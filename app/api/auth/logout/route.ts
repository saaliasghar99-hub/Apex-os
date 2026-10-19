import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type Database = {
  prepare: (query: string) => {
    bind: (...values: unknown[]) => {
      run: () => Promise<unknown>;
    };
  };
};

export async function POST() {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("apex_session")?.value;

    if (sessionId) {
      const { env } = await getCloudflareContext({ async: true });
      const DB = (env as { DB: Database }).DB;

      await DB
        .prepare("DELETE FROM sessions WHERE id = ?")
        .bind(sessionId)
        .run();
    }

    cookieStore.delete("apex_session");

    return NextResponse.json({
      success: true,
      message: "با موفقیت خارج شدید.",
    });
  } catch (error) {
    console.error("LOGOUT_ERROR:", error);

    return NextResponse.json(
      { error: "خطایی هنگام خروج رخ داد." },
      { status: 500 }
    );
  }
}