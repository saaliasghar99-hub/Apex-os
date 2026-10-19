import { NextResponse } from "next/server";
import { randomUUID, randomBytes, scryptSync } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";


export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
  username?: unknown;
  email?: unknown;
  password?: unknown;
};

const username = String(body.username ?? "").trim();
const email = String(body.email ?? "").trim().toLowerCase();
const password = String(body.password ?? "");

    if (!username || !email || !password) {
      return NextResponse.json(
        { error: "نام کاربری، ایمیل و رمز عبور الزامی هستند." },
        { status: 400 }
      );
    }

    if (username.length < 3) {
      return NextResponse.json(
        { error: "نام کاربری باید حداقل ۳ کاراکتر باشد." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "رمز عبور باید حداقل ۸ کاراکتر باشد." },
        { status: 400 }
      );
    }

    const { env } = await getCloudflareContext({ async: true });

const DB = (env as {
  DB: {
    prepare: (query: string) => {
      bind: (...values: unknown[]) => {
        first: <T = unknown>() => Promise<T | null>;
        run: () => Promise<unknown>;
      };
    };
  };
}).DB;

    const existingUser = await DB
      .prepare(
        "SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1"
      )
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
    const passwordHash = `${salt}:${hash}`;

    const id = randomUUID();

    await DB
      .prepare(
        `INSERT INTO users
        (id, username, email, password_hash, display_name)
        VALUES (?, ?, ?, ?, ?)`
      )
      .bind(id, username, email, passwordHash, username)
      .run();

    return NextResponse.json(
      {
        success: true,
        user: {
          id,
          username,
          email,
          displayName: username,
        },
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