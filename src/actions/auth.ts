"use server";

import { redirect } from "next/navigation";
import { AuthError, CredentialsSignin } from "next-auth";
import { z } from "zod";

import { signIn, signOut } from "@/auth";
import {
  EMAIL_NOT_VERIFIED,
  RATE_LIMITED,
  RateLimitedError,
  SIGN_IN_RATE_LIMITED,
} from "@/lib/auth-errors";
import { isEmailVerificationEnabled } from "@/lib/email-verification";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  getClientIp,
  rateLimitKey,
  tooManyAttemptsMessage,
} from "@/lib/rate-limit";
import { resetPassword, sendPasswordReset, wasResetRecentlySent } from "@/lib/password-reset";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
} from "@/lib/validations/auth";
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

export interface ForgotPasswordState {
  message?: string;
  error?: string;
}

export interface ResetPasswordState {
  error?: string;
  fieldErrors?: { password?: string; confirmPassword?: string };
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
    if (error instanceof RateLimitedError) {
      return { error: tooManyAttemptsMessage(error.reset) };
    }
    if (error instanceof CredentialsSignin && error.code === RATE_LIMITED) {
      return { error: SIGN_IN_RATE_LIMITED };
    }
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

  const limit = await checkRateLimit(
    "resendVerification",
    rateLimitKey(await getClientIp(), email.data),
  );
  if (!limit.success) return { message: tooManyAttemptsMessage(limit.reset) };

  const user = await prisma.user.findUnique({
    where: { email: email.data },
    select: { password: true, emailVerified: true },
  });
  if (!user?.password || user.emailVerified) return reply;
  if (await wasRecentlySent(email.data)) return reply;

  await sendVerification(email.data);
  return reply;
}

export async function requestPasswordReset(
  _prevState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const limit = await checkRateLimit("forgotPassword", await getClientIp());
  if (!limit.success) return { error: tooManyAttemptsMessage(limit.reset) };

  // Same reply whatever the outcome, so this can't be used to probe for accounts.
  const reply = { message: "If an account exists for that email, a reset link is on its way." };
  const { email } = parsed.data;

  try {
    const user = await prisma.user.findUnique({ where: { email }, select: { password: true } });
    // OAuth-only accounts have no password to reset.
    if (!user?.password) return reply;
    if (await wasResetRecentlySent(email)) return reply;
    await sendPasswordReset(email);
  } catch (error) {
    console.error("Password reset request failed", error);
  }
  return reply;
}

const RESET_ERRORS = {
  expired: "This reset link has expired. Request a new one.",
  invalid: "This reset link is invalid or has already been used.",
} as const;

export async function resetPasswordWithToken(
  _prevState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    const { fieldErrors, formErrors } = z.flattenError(parsed.error);
    if (fieldErrors.token) return { error: RESET_ERRORS.invalid };
    return {
      error: formErrors[0],
      fieldErrors: {
        password: fieldErrors.password?.[0],
        confirmPassword: fieldErrors.confirmPassword?.[0],
      },
    };
  }

  const limit = await checkRateLimit("resetPassword", await getClientIp());
  if (!limit.success) return { error: tooManyAttemptsMessage(limit.reset) };

  let result;
  try {
    result = await resetPassword(parsed.data.token, parsed.data.password);
  } catch (error) {
    console.error("Password reset failed", error);
    return { error: "Something went wrong. Please try again." };
  }
  if (result !== "reset") return { error: RESET_ERRORS[result] };

  redirect("/sign-in?reset=1");
}

export async function signOutUser() {
  await signOut({ redirectTo: "/sign-in" });
}
