import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const symbol =
    req.nextUrl.searchParams.get("symbol") || "XAU/USD";
    const interval =
  req.nextUrl.searchParams.get("interval") || "5min";

  const apiKey = process.env.TWELVEDATA_API_KEY;

  try {
    const url =
      `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(
        symbol
      )}&interval=${interval}&outputsize=100&apikey=${apiKey}`;

    const res = await fetch(url, {
      next: {
        revalidate: 600,
      },
    });

    const data = await res.json();

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch candle data" },
      { status: 500 }
    );
  }
}