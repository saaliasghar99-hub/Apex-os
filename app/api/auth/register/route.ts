import { NextResponse } from "next/server";
import { randomUUID, randomBytes, scryptSync } from "node:crypto";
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
    const body = (await request.json()) as {
      username?: unknown;
      email?: unknown;
      password?: unknown;
      displayName?: unknown;
    };

    const username = String(body.username ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const displayName = String(body.displayName ?? "").trim() || username;

    if (!username || !email || !password) {
      return NextResponse.json(
        { error: "نام کاربری، ایمیل و رمز عبور الزامی هستند." },
        { status: 400 }
      );
    }

    if (username.length < 3 || username.length > 32) {
      return NextResponse.json(
        { error: "نام کاربری باید بین ۳ تا ۳۲ کاراکتر باشد." },
        { status: 400 }
      );
    }

    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      return NextResponse.json({ error: "آدرس ایمیل معتبر نیست." }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "رمز عبور باید حداقل ۸ کاراکتر باشد." },
        { status: 400 }
      );
    }

    const { env } = await getCloudflareContext({ async: true });
    const typedEnv = env as { DB: Database; RESEND_API_KEY?: string; RESEND_FROM_EMAIL?: string; NEXT_PUBLIC_APP_URL?: string };
    const DB = typedEnv.DB;

    const existingUser = await DB
      .prepare("SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1")
      .bind(username, email)
      .first();

    if (existingUser) {
      return NextResponse.json(
        { error: "این نام کاربری یا ایمیل قبلاً ثبت شده است." },
        { status: 409 }
      );
    }

    const salt = randomBytes(16).toString("hex");
    const hash = scryptSync(password, salt, 64).toString("hex");
    const id = randomUUID();

    await DB.prepare(
      `INSERT INTO users
       (id, username, email, password_hash, display_name, email_verified)
       VALUES (?, ?, ?, ?, ?, 0)`
    ).bind(id, username, email, `${salt}:${hash}`, displayName).run();

    const { token, tokenHash } = createVerificationToken();
    const expiresAt = Math.floor(Date.now() / 1000) + 30 * 60;

    await DB.prepare(
      `INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?)`
    ).bind(randomUUID(), id, tokenHash, expiresAt, Math.floor(Date.now() / 1000)).run();

    try {
      await sendVerificationEmail(typedEnv, email, token, new URL(request.url).origin);
    } catch (emailError) {
      console.error("REGISTER_EMAIL_ERROR", emailError);
      return NextResponse.json(
        {
          success: true,
          emailSent: false,
          message: "حساب ساخته شد، اما ارسال ایمیل انجام نشد. از صفحه ورود گزینه ارسال مجدد ایمیل را بزنید.",
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        emailSent: true,
        message: "حساب ساخته شد. لینک تأیید به ایمیل شما ارسال شد.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("REGISTER_ERROR:", error);
    return NextResponse.json(
      { error: "خطایی هنگام ثبت‌نام رخ داد." },
      { status: 500 }
    );
  }
}