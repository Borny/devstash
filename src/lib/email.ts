import { Resend } from "resend";

const DEFAULT_FROM = "DevStash <onboarding@resend.dev>";

let resend: Resend | undefined;

function getResend() {
  if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY is not set");
  resend ??= new Resend(process.env.RESEND_API_KEY);
  return resend;
}

export async function sendVerificationEmail(to: string, url: string): Promise<boolean> {
  const { error } = await getResend().emails.send({
    from: process.env.EMAIL_FROM ?? DEFAULT_FROM,
    to,
    subject: "Verify your DevStash email",
    text: `Confirm your email address to finish setting up your DevStash account:\n\n${url}\n\nThis link expires in 24 hours. If you didn't create an account, you can ignore this email.`,
    html: `<p>Confirm your email address to finish setting up your DevStash account.</p>
<p><a href="${url}">Verify email</a></p>
<p>This link expires in 24 hours. If you didn't create an account, you can ignore this email.</p>`,
  });

  if (error) {
    console.error("Failed to send verification email", error.name, error.message);
    return false;
  }
  return true;
}
