import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function PATCH(request: Request) {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("apex_session")?.value;

    if (!sessionId) {
      return NextResponse.json(
        { error: "احراز هویت انجام نشده است." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      displayName?: unknown;
      email?: unknown;
    };

    const displayName = String(body.displayName ?? "").trim();
    const email = String(body.email ?? "").trim();

    if (!displayName || !email) {
      return NextResponse.json(
        { error: "نام نمایشی و ایمیل الزامی هستند." },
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

    const session = await DB
      .prepare(
        `SELECT user_id, expires_at
         FROM sessions
         WHERE id = ?
         LIMIT 1`
      )
      .bind(sessionId)
      .first<{
        user_id: string;
        expires_at: number;
      }>();

    if (!session) {
      cookieStore.delete("apex_session");

      return NextResponse.json(
        { error: "Session معتبر نیست." },
        { status: 401 }
      );
    }

    const now = Math.floor(Date.now() / 1000);

    if (session.expires_at < now) {
      cookieStore.delete("apex_session");

      return NextResponse.json(
        { error: "Session منقضی شده است." },
        { status: 401 }
      );
    }

    await DB
      .prepare(
        `UPDATE users
         SET display_name = ?, email = ?
         WHERE id = ?`
      )
      .bind(displayName, email, session.user_id)
      .run();

    return NextResponse.json({
      success: true,
      message: "اطلاعات پروفایل با موفقیت بروزرسانی شد.",
      user: {
        displayName,
        email,
      },
    });
  } catch (error) {
    console.error("PROFILE_UPDATE_ERROR:", error);

    return NextResponse.json(
      { error: "خطایی هنگام بروزرسانی پروفایل رخ داد." },
      { status: 500 }
    );
  }
}