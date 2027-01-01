import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { randomUUID } from "node:crypto";
import { createVerificationToken, sendVerificationEmail } from "@/lib/emailVerification";

type Database = {
  prepare: (query: string) => {
    bind: (...values: unknown[]) => {
      first: <T = unknown>() => Promise<T | null>;
      run: () => Promise<unknown>;
    };
  };
};

export async function PATCH(request: Request) {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("apex_session")?.value;
    if (!sessionId) {
      return NextResponse.json({ error: "احراز هویت انجام نشده است." }, { status: 401 });
    }

    const body = (await request.json()) as { displayName?: unknown; email?: unknown };
    const displayName = String(body.displayName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    if (!displayName || !email || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      return NextResponse.json({ error: "نام نمایشی و ایمیل معتبر الزامی هستند." }, { status: 400 });
    }

    const { env } = await getCloudflareContext({ async: true });
    const typedEnv = env as {
      DB: Database;
      RESEND_API_KEY?: string;
      RESEND_FROM_EMAIL?: string;
      NEXT_PUBLIC_APP_URL?: string;
    };
    const DB = typedEnv.DB;

    const session = await DB.prepare(
      "SELECT user_id, expires_at FROM sessions WHERE id = ? LIMIT 1"
    ).bind(sessionId).first<{ user_id: string; expires_at: number }>();

    if (!session || session.expires_at <= Math.floor(Date.now() / 1000)) {
      cookieStore.delete("apex_session");
      return NextResponse.json({ error: "Session معتبر نیست یا منقضی شده است." }, { status: 401 });
    }

    const current = await DB.prepare(
      "SELECT email FROM users WHERE id = ? LIMIT 1"
    ).bind(session.user_id).first<{ email: string }>();
    if (!current) {
      return NextResponse.json({ error: "حساب کاربری پیدا نشد." }, { status: 404 });
    }

    if (email !== current.email.toLowerCase()) {
      const duplicate = await DB.prepare(
        "SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1"
      ).bind(email, session.user_id).first();
      if (duplicate) {
        return NextResponse.json({ error: "این ایمیل قبلاً استفاده شده است." }, { status: 409 });
      }

      const { token, tokenHash } = createVerificationToken();
      const now = Math.floor(Date.now() / 1000);
      await DB.prepare(
        "UPDATE users SET display_name = ?, email = ?, email_verified = 0 WHERE id = ?"
      ).bind(displayName, email, session.user_id).run();
      await DB.prepare(
        "DELETE FROM email_verification_tokens WHERE user_id = ?"
      ).bind(session.user_id).run();
      await DB.prepare(
        `INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?)`
      ).bind(randomUUID(), session.user_id, tokenHash, now + 1800, now).run();

      try {
        await sendVerificationEmail(typedEnv, email, token, new URL(request.url).origin);
      } catch (error) {
        console.error("PROFILE_EMAIL_VERIFICATION_ERROR", error);
        return NextResponse.json({
          success: true,
          emailVerified: false,
          message: "نام نمایشی و ایمیل تغییر کرد، اما ارسال لینک تأیید انجام نشد. از ورود، لینک را دوباره درخواست کنید.",
        });
      }

      return NextResponse.json({
        success: true,
        emailVerified: false,
        message: "ایمیل تغییر کرد. برای فعال شدن دوباره حساب، لینک تأیید ارسال‌شده را باز کنید.",
      });
    }

    await DB.prepare(
      "UPDATE users SET display_name = ? WHERE id = ?"
    ).bind(displayName, session.user_id).run();

    return NextResponse.json({
      success: true,
      emailVerified: true,
      message: "اطلاعات پروفایل با موفقیت بروزرسانی شد.",
      user: { displayName, email },
    });
  } catch (error) {
    console.error("PROFILE_UPDATE_ERROR:", error);
    return NextResponse.json({ error: "خطایی هنگام بروزرسانی پروفایل رخ داد." }, { status: 500 });
  }
}