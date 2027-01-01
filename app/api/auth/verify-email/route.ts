import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { hashVerificationToken } from "@/lib/emailVerification";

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
    const body = (await request.json()) as { token?: unknown };
    const token = String(body.token ?? "");
    if (!/^[a-f0-9]{64}$/.test(token)) {
      return NextResponse.json({ error: "لینک تأیید معتبر نیست." }, { status: 400 });
    }

    const { env } = await getCloudflareContext({ async: true });
    const DB = (env as { DB: Database }).DB;
    const now = Math.floor(Date.now() / 1000);
    const record = await DB.prepare(
      `SELECT id, user_id, expires_at, used_at
       FROM email_verification_tokens WHERE token_hash = ? LIMIT 1`
    ).bind(hashVerificationToken(token)).first<{
      id: string; user_id: string; expires_at: number; used_at: number | null;
    }>();

    if (!record || record.used_at || record.expires_at < now) {
      return NextResponse.json(
        { error: "این لینک منقضی شده یا قبلاً استفاده شده است. لینک جدید درخواست کنید." },
        { status: 400 }
      );
    }

    await DB.prepare("UPDATE users SET email_verified = 1 WHERE id = ?")
      .bind(record.user_id).run();
    await DB.prepare("UPDATE email_verification_tokens SET used_at = ? WHERE id = ?")
      .bind(now, record.id).run();
    await DB.prepare("DELETE FROM email_verification_tokens WHERE user_id = ? AND id != ?")
      .bind(record.user_id, record.id).run();

    return NextResponse.json({ success: true, message: "ایمیل شما با موفقیت تأیید شد." });
  } catch (error) {
    console.error("VERIFY_EMAIL_ERROR", error);
    return NextResponse.json({ error: "تأیید ایمیل با خطا مواجه شد." }, { status: 500 });
  }
}