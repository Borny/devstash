"use server";

import { AuthError, CredentialsSignin } from "next-auth";

import { signIn, signOut } from "@/auth";
import { EMAIL_NOT_VERIFIED } from "@/lib/auth-errors";
import { isEmailVerificationEnabled } from "@/lib/email-verification";
import { prisma } from "@/lib/prisma";
import { signInSchema } from "@/lib/validations/auth";
import { sendVerification, wasRecentlySent } from "@/lib/verification";

const DEFAULT_REDIRECT = "/dashboard";

export interface SignInState {
  error?: string;
  // Set when the password was right but the email isn't verified yet.
  unverifiedEmail?: string;
}

export interface ResendState {
  message?: string;
}

// Only allow same-site relative paths, so callbackUrl can't redirect off-site.
function getSafeRedirect(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return DEFAULT_REDIRECT;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  return DEFAULT_REDIRECT;
}

export async function signInWithCredentials(
  _prevState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    await signIn("credentials", {
      ...parsed.data,
      redirectTo: getSafeRedirect(formData.get("callbackUrl")),
    });
  } catch (error) {
    if (error instanceof CredentialsSignin && error.code === EMAIL_NOT_VERIFIED) {
      return {
        error: "Please verify your email before signing in. Check your inbox for the link.",
        unverifiedEmail: parsed.data.email,
      };
    }
    if (error instanceof AuthError) {
      return {
        error:
          error.type === "CredentialsSignin"
            ? "Invalid email or password"
            : "Something went wrong. Please try again.",
      };
    }
    // Rethrow the redirect signal from a successful sign-in.
    throw error;
  }
  return {};
}

export async function signInWithGitHub(formData: FormData) {
  await signIn("github", { redirectTo: getSafeRedirect(formData.get("callbackUrl")) });
}

export async function resendVerificationEmail(
  _prevState: ResendState,
  formData: FormData,
): Promise<ResendState> {
  // Same reply whatever the outcome, so this can't be used to probe for accounts.
  const reply = { message: "If that account needs verifying, a new link is on its way." };

  if (!isEmailVerificationEnabled()) return reply;

  const email = signInSchema.shape.email.safeParse(formData.get("email"));
  if (!email.success) return reply;

  const user = await prisma.user.findUnique({
    where: { email: email.data },
    select: { password: true, emailVerified: true },
  });
  if (!user?.password || user.emailVerified) return reply;
  if (await wasRecentlySent(email.data)) return reply;

  await sendVerification(email.data);
  return reply;
}

export async function signOutUser() {
  await signOut({ redirectTo: "/sign-in" });
}
