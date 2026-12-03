import { CredentialsSignin } from "next-auth";

export const EMAIL_NOT_VERIFIED = "email_not_verified";
export const RATE_LIMITED = "rate_limited";

// Used when only the error code survives, e.g. the redirect from
// /api/auth/callback/credentials back to /sign-in.
export const SIGN_IN_RATE_LIMITED = "Too many attempts. Please try again in a few minutes.";

// Thrown from `authorize` when the password is right but the email isn't verified.
export class EmailNotVerifiedError extends CredentialsSignin {
  code = EMAIL_NOT_VERIFIED;
}

// Thrown from `authorize` when there have been too many sign-in attempts.
export class RateLimitedError extends CredentialsSignin {
  code = RATE_LIMITED;

  constructor(readonly reset: number) {
    super();
  }
}
