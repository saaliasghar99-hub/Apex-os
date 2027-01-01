import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createVerificationToken, sendVerificationEmail } from "@/lib/emailVerification";

type Database = {
  prepare: (query: string) => {
    bind: (...values: unknown[]) => {
      first: <T = unknown>() => Promise<T | null>;
      run: () => Promise<unknown>;
    };
  };
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: unknown };
    const email = String(body.email ?? "").trim().toLowerCase();
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      return NextResponse.json({ error: "ایمیل معتبر وارد کنید." }, { status: 400 });
    }

    const { env } = await getCloudflareContext({ async: true });
    const typedEnv = env as { DB: Database; RESEND_API_KEY?: string; RESEND_FROM_EMAIL?: string; NEXT_PUBLIC_APP_URL?: string };
    const user = await typedEnv.DB.prepare(
      "SELECT id, email_verified FROM users WHERE email = ? LIMIT 1"
    ).bind(email).first<{ id: string; email_verified: number }>();

    // Avoid revealing whether an address has an account.
    if (!user || user.email_verified === 1) {
      return NextResponse.json({ success: true, message: "اگر این ایمیل نیاز به تأیید داشته باشد، لینک ارسال می‌شود." });
    }

    const { token, tokenHash } = createVerificationToken();
    const now = Math.floor(Date.now() / 1000);
    await typedEnv.DB.prepare(
      "DELETE FROM email_verification_tokens WHERE user_id = ?"
    ).bind(user.id).run();
    await typedEnv.DB.prepare(
      `INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?)`
    ).bind(randomUUID(), user.id, tokenHash, now + 30 * 60, now).run();

    await sendVerificationEmail(typedEnv, email, token, new URL(request.url).origin);
    return NextResponse.json({ success: true, message: "اگر این ایمیل نیاز به تأیید داشته باشد، لینک ارسال می‌شود." });
  } catch (error) {
    console.error("RESEND_VERIFICATION_ERROR", error);
    return NextResponse.json({ error: "ارسال ایمیل انجام نشد. تنظیمات سرویس ایمیل را بررسی کنید." }, { status: 503 });
  }
}