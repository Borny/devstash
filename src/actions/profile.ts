"use server";

import { z } from "zod";

import { auth, signOut } from "@/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, tooManyAttemptsMessage } from "@/lib/rate-limit";
import { PASSWORD_RESET_PREFIX } from "@/lib/tokens";
import { changePasswordSchema, type ChangePasswordInput } from "@/lib/validations/auth";

export interface ActionState<T = undefined> {
  success?: boolean;
  data?: T;
  error?: string;
}

export interface ChangePasswordState extends ActionState<{ message: string }> {
  fieldErrors?: Partial<Record<keyof ChangePasswordInput, string>>;
}

async function getSessionUserId() {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function changePassword(
  _prevState: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const userId = await getSessionUserId();
  if (!userId) return { success: false, error: "You need to sign in again." };

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return {
      success: false,
      fieldErrors: Object.fromEntries(
        Object.entries(fieldErrors).map(([key, messages]) => [key, messages?.[0]]),
      ),
    };
  }

  // Stops a hijacked session from guessing the current password.
  const limit = await checkRateLimit("changePassword", userId);
  if (!limit.success) {
    return { success: false, error: tooManyAttemptsMessage(limit.reset) };
  }

  try {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { password: true } });
    if (!user?.password) {
      return { success: false, error: "This account signs in with GitHub and has no password." };
    }
    if (!(await verifyPassword(parsed.data.currentPassword, user.password))) {
      return { success: false, fieldErrors: { currentPassword: "Current password is incorrect" } };
    }

    await prisma.user.update({
      where: { id: userId },
      data: { password: await hashPassword(parsed.data.newPassword) },
    });
    return { success: true, data: { message: "Password updated." } };
  } catch (error) {
    console.error("Change password failed", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

export async function deleteAccount(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await getSessionUserId();
  if (!userId) return { success: false, error: "You need to sign in again." };

  try {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
    if (!user) return { success: false, error: "Account not found." };

    const typed = formData.get("confirmEmail");
    if (typeof typed !== "string" || typed.trim().toLowerCase() !== user.email.toLowerCase()) {
      return { success: false, error: "The email you typed doesn't match your account." };
    }

    // Cascades remove collections, tags, custom types and OAuth accounts. Items go
    // first because Item -> ItemType is Restrict, which would block deleting custom
    // types that still have items. Verification and reset tokens aren't linked to
    // the user, so they're cleared by email.
    await prisma.$transaction([
      prisma.item.deleteMany({ where: { userId } }),
      prisma.verificationToken.deleteMany({
        where: { identifier: { in: [user.email, `${PASSWORD_RESET_PREFIX}${user.email}`] } },
      }),
      prisma.user.delete({ where: { id: userId } }),
    ]);
  } catch (error) {
    console.error("Delete account failed", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }

  // Throws the redirect, so it stays outside the try.
  await signOut({ redirectTo: "/sign-in?deleted=1" });
  return { success: true };
}
