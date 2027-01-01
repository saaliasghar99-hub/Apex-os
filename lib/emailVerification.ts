import { createHash, randomBytes } from "node:crypto";

type EmailEnv = {
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  NEXT_PUBLIC_APP_URL?: string;
};

export function createVerificationToken() {
  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  return { token, tokenHash };
}

export function hashVerificationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function sendVerificationEmail(
  env: EmailEnv,
  email: string,
  token: string,
  requestOrigin: string
) {
  if (!env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const appUrl = (env.NEXT_PUBLIC_APP_URL || requestOrigin).replace(/\\/$/, "");
  const verifyUrl = `${appUrl}/verify-email?token=${encodeURIComponent(token)}`;
  const from = env.RESEND_FROM_EMAIL || "APEX OS <onboarding@resend.dev>";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Verify your APEX OS email",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:32px;color:#18181b">
          <h1 style="color:#ca8a04">APEX OS</h1>
          <h2>Verify your email address</h2>
          <p>Thanks for creating an APEX OS account. Confirm your email address by clicking the button below.</p>
          <p><a href="${verifyUrl}" style="display:inline-block;background:#eab308;color:#111827;text-decoration:none;padding:13px 22px;border-radius:8px;font-weight:bold">Verify email</a></p>
          <p>If you did not create this account, you can ignore this message.</p>
          <p style="color:#71717a;font-size:12px">This link expires in 30 minutes.</p>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    console.error("RESEND_API_ERROR", response.status, detail);
    throw new Error("Email provider rejected the message");
  }
}
