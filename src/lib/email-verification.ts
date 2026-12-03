// On unless EMAIL_VERIFICATION_ENABLED is exactly "false", so a missing var stays secure.
export function isEmailVerificationEnabled(): boolean {
  return process.env.EMAIL_VERIFICATION_ENABLED !== "false";
}
