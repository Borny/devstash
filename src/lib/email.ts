import { Resend } from "resend";

const DEFAULT_FROM = "DevStash <onboarding@resend.dev>";

let resend: Resend | undefined;

function getResend() {
  if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY is not set");
  resend ??= new Resend(process.env.RESEND_API_KEY);
  return resend;
}

interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

async function sendEmail(message: EmailMessage, label: string): Promise<boolean> {
  const { error } = await getResend().emails.send({
    from: process.env.EMAIL_FROM ?? DEFAULT_FROM,
    ...message,
  });

  if (error) {
    console.error(`Failed to send ${label} email`, error.name, error.message);
    return false;
  }
  return true;
}

export function sendVerificationEmail(to: string, url: string): Promise<boolean> {
  return sendEmail(
    {
      to,
      subject: "Verify your DevStash email",
      text: `Confirm your email address to finish setting up your DevStash account:\n\n${url}\n\nThis link expires in 24 hours. If you didn't create an account, you can ignore this email.`,
      html: `<p>Confirm your email address to finish setting up your DevStash account.</p>
<p><a href="${url}">Verify email</a></p>
<p>This link expires in 24 hours. If you didn't create an account, you can ignore this email.</p>`,
    },
    "verification",
  );
}

export function sendPasswordResetEmail(to: string, url: string): Promise<boolean> {
  return sendEmail(
    {
      to,
      subject: "Reset your DevStash password",
      text: `Someone asked to reset the password for your DevStash account. Choose a new one here:\n\n${url}\n\nThis link expires in 1 hour. If you didn't ask for this, you can ignore this email and your password won't change.`,
      html: `<p>Someone asked to reset the password for your DevStash account.</p>
<p><a href="${url}">Choose a new password</a></p>
<p>This link expires in 1 hour. If you didn't ask for this, you can ignore this email and your password won't change.</p>`,
    },
    "password reset",
  );
}
