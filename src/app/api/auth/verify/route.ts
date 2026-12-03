import { redirect } from "next/navigation";

import { verifyEmailToken } from "@/lib/verification";

const ERRORS = {
  expired: "VerificationExpired",
  invalid: "VerificationInvalid",
} as const;

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  const result = token ? await verifyEmailToken(token) : "invalid";

  if (result === "verified") redirect("/sign-in?verified=1");
  redirect(`/sign-in?error=${ERRORS[result]}`);
}
