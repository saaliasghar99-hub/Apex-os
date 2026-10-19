import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { scryptSync, timingSafeEqual } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";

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
      password?: unknown;
    };

    const username = String(body.username ?? "").trim();
    const password = String(body.password ?? "");

    if (!username || !password) {
      return NextResponse.json(
        { error: "نام کاربری و رمز عبور الزامی هستند." },
        { status: 400 }
      );
    }

    const { env } = await getCloudflareContext({ async: true });

    const DB = (env as { DB: Database }).DB;

    const user = await DB
      .prepare(
        `SELECT id, username, email, password_hash, display_name
         FROM users
         WHERE username = ?
         LIMIT 1`
      )
      .bind(username)
      .first<{
        id: string;
        username: string;
        email: string;
        password_hash: string;
        display_name: string | null;
      }>();

    if (!user) {
      return NextResponse.json(
        { error: "نام کاربری یا رمز عبور اشتباه است." },
        { status: 401 }
      );
    }

    const [salt, storedHash] = user.password_hash.split(":");

    if (!salt || !storedHash) {
      return NextResponse.json(
        { error: "اطلاعات رمز عبور این حساب معتبر نیست." },
        { status: 500 }
      );
    }

    const calculatedHash = scryptSync(password, salt, 64);
    const storedHashBuffer = Buffer.from(storedHash, "hex");

    if (
      storedHashBuffer.length !== calculatedHash.length ||
      !timingSafeEqual(calculatedHash, storedHashBuffer)
    ) {
      return NextResponse.json(
        { error: "نام کاربری یا رمز عبور اشتباه است." },
        { status: 401 }
      );
    }

    // ساخت Session
    const sessionId = crypto.randomUUID();

    const expiresAt =
      Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;

    await DB
      .prepare(
        `INSERT INTO sessions (id, user_id, expires_at)
         VALUES (?, ?, ?)`
      )
      .bind(sessionId, user.id, expiresAt)
      .run();

    // ذخیره Session در Cookie
    const cookieStore = await cookies();

    cookieStore.set("apex_session", sessionId, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return NextResponse.json({
      success: true,
      message: "ورود با موفقیت انجام شد.",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.display_name || user.username,
      },
    });
  } catch (error) {
    console.error("LOGIN_ERROR:", error);

    return NextResponse.json(
      { error: "خطایی هنگام ورود رخ داد." },
      { status: 500 }
    );
  }
}