import { CredentialsSignin } from "next-auth";

export const EMAIL_NOT_VERIFIED = "email_not_verified";

// Thrown from `authorize` when the password is right but the email isn't verified.
export class EmailNotVerifiedError extends CredentialsSignin {
  code = EMAIL_NOT_VERIFIED;
}
