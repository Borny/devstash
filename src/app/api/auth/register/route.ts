import { Prisma } from "@/generated/prisma/client";
import { hashPassword } from "@/lib/password";
import { isEmailVerificationEnabled } from "@/lib/email-verification";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  getClientIp,
  retryAfterMinutes,
  tooManyAttemptsMessage,
} from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validations/auth";
import { sendVerification } from "@/lib/verification";

interface RegisterResponse {
  success: boolean;
  data?: { id: string; email: string; name: string | null; emailSent: boolean };
  error?: string;
}

function json(body: RegisterResponse, status: number, init?: ResponseInit) {
  return Response.json(body, { ...init, status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ success: false, error: "Invalid JSON body" }, 400);
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return json({ success: false, error: parsed.error.issues[0].message }, 400);
  }

  const { name, email, password } = parsed.data;

  const limit = await checkRateLimit("register", await getClientIp());
  if (!limit.success) {
    return json({ success: false, error: tooManyAttemptsMessage(limit.reset) }, 429, {
      headers: { "Retry-After": String(retryAfterMinutes(limit.reset) * 60) },
    });
  }

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    return json({ success: false, error: "An account with this email already exists" }, 409);
  }

  let user;
  try {
    user = await prisma.user.create({
      data: { name, email, password: await hashPassword(password) },
      select: { id: true, email: true, name: true },
    });
  } catch (error) {
    // Another request registered the same email between the check and the create.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return json({ success: false, error: "An account with this email already exists" }, 409);
    }
    console.error("Registration failed", error);
    return json({ success: false, error: "Registration failed" }, 500);
  }

  // The account exists either way; if sending fails the user can request a new link.
  let emailSent = false;
  if (!isEmailVerificationEnabled()) {
    return json({ success: true, data: { ...user, emailSent } }, 201);
  }
  try {
    emailSent = await sendVerification(user.email);
  } catch (error) {
    console.error("Failed to create verification", error);
  }
  return json({ success: true, data: { ...user, emailSent } }, 201);
}
