import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("apex_session")?.value;

    if (!sessionId) {
      return NextResponse.json(
        { error: "احراز هویت انجام نشده است." },
        { status: 401 }
      );
    }

    const { env } = await getCloudflareContext({ async: true });

    const DB = (env as {
      DB: {
        prepare: (query: string) => {
          bind: (...values: unknown[]) => {
  first: <T = unknown>() => Promise<T | null>;
  all: <T = unknown>() => Promise<{ results: T[] }>;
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
      return NextResponse.json(
        { error: "Session معتبر نیست." },
        { status: 401 }
      );
    }

    const now = Math.floor(Date.now() / 1000);

    if (session.expires_at < now) {
      return NextResponse.json(
        { error: "Session منقضی شده است." },
        { status: 401 }
      );
    }

    const messages = await DB
      .prepare(
        `SELECT id, user_id, username, message, created_at
         FROM chat_messages
         ORDER BY created_at DESC
         LIMIT 100`
      )
      .bind()
      .all<{
        id: string;
        user_id: string;
        username: string;
        message: string;
        created_at: number;
      }>();

    return NextResponse.json({
      success: true,
      messages: messages.results.reverse(),
    });
  } catch (error) {
    console.error("CHAT_GET_ERROR:", error);

    return NextResponse.json(
      { error: "خطایی هنگام دریافت پیام‌ها رخ داد." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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
      message?: unknown;
    };

    const message = String(body.message ?? "").trim();

    if (!message) {
      return NextResponse.json(
        { error: "پیام نمی‌تواند خالی باشد." },
        { status: 400 }
      );
    }

    if (message.length > 1000) {
      return NextResponse.json(
        { error: "پیام بیش از حد طولانی است." },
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
        `SELECT
           s.user_id,
           s.expires_at,
           u.username
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.id = ?
         LIMIT 1`
      )
      .bind(sessionId)
      .first<{
        user_id: string;
        expires_at: number;
        username: string;
      }>();

    if (!session) {
      return NextResponse.json(
        { error: "Session معتبر نیست." },
        { status: 401 }
      );
    }

    const now = Math.floor(Date.now() / 1000);

    if (session.expires_at < now) {
      return NextResponse.json(
        { error: "Session منقضی شده است." },
        { status: 401 }
      );
    }

    const id = crypto.randomUUID();
    const createdAt = Math.floor(Date.now() / 1000);

    await DB
      .prepare(
        `INSERT INTO chat_messages
         (id, user_id, username, message, created_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        session.user_id,
        session.username,
        message,
        createdAt
      )
      .run();

    return NextResponse.json({
      success: true,
      message: {
        id,
        user_id: session.user_id,
        username: session.username,
        message,
        created_at: createdAt,
      },
    });
  } catch (error) {
    console.error("CHAT_POST_ERROR:", error);

    return NextResponse.json(
      { error: "خطایی هنگام ارسال پیام رخ داد." },
      { status: 500 }
    );
  }
}
export async function DELETE(request: Request) {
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
      id?: unknown;
    };

    const id = String(body.id ?? "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "شناسه پیام الزامی است." },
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
      return NextResponse.json(
        { error: "Session معتبر نیست." },
        { status: 401 }
      );
    }

    const now = Math.floor(Date.now() / 1000);

    if (session.expires_at < now) {
      return NextResponse.json(
        { error: "Session منقضی شده است." },
        { status: 401 }
      );
    }

    const message = await DB
      .prepare(
        `SELECT id, user_id
         FROM chat_messages
         WHERE id = ?
         LIMIT 1`
      )
      .bind(id)
      .first<{
        id: string;
        user_id: string;
      }>();

    if (!message) {
      return NextResponse.json(
        { error: "پیام پیدا نشد." },
        { status: 404 }
      );
    }

    if (message.user_id !== session.user_id) {
      return NextResponse.json(
        { error: "شما اجازه حذف این پیام را ندارید." },
        { status: 403 }
      );
    }

    await DB
      .prepare(
        `DELETE FROM chat_messages
         WHERE id = ? AND user_id = ?`
      )
      .bind(id, session.user_id)
      .run();

    return NextResponse.json({
      success: true,
      deletedId: id,
    });
  } catch (error) {
    console.error("CHAT_DELETE_ERROR:", error);

    return NextResponse.json(
      { error: "خطایی هنگام حذف پیام رخ داد." },
      { status: 500 }
    );
  }
}