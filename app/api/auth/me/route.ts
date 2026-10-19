import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type Database = {
  prepare: (query: string) => {
    bind: (...values: unknown[]) => {
      first: <T = unknown>() => Promise<T | null>;
    };
  };
};

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("apex_session")?.value;

    if (!sessionId) {
      return NextResponse.json(
        { authenticated: false },
        { status: 401 }
      );
    }

    const { env } = await getCloudflareContext({ async: true });
    const DB = (env as { DB: Database }).DB;

    const session = await DB
      .prepare(
        `SELECT s.id, s.user_id, s.expires_at,
                u.username, u.email, u.display_name
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.id = ?
         LIMIT 1`
      )
      .bind(sessionId)
      .first<{
        id: string;
        user_id: string;
        expires_at: number;
        username: string;
        email: string;
        display_name: string | null;
      }>();

    if (!session) {
      return NextResponse.json(
        { authenticated: false },
        { status: 401 }
      );
    }

    const now = Math.floor(Date.now() / 1000);

    if (session.expires_at <= now) {
      return NextResponse.json(
        { authenticated: false },
        { status: 401 }
      );
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: session.user_id,
        username: session.username,
        email: session.email,
        displayName: session.display_name || session.username,
      },
    });
  } catch (error) {
    console.error("ME_ERROR:", error);

    return NextResponse.json(
      { error: "خطایی هنگام بررسی ورود رخ داد." },
      { status: 500 }
    );
  }
}