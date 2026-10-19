import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const symbol =
    req.nextUrl.searchParams.get("symbol") || "BTC/USD";

  const apiKey = process.env.TWELVEDATA_API_KEY;

  try {
    const url =
      `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(symbol)}&apikey=${apiKey}`;

    const res = await fetch(url, {
      next: {
        revalidate: 600,
      },
    });

    const data = await res.json();

    return NextResponse.json(data);

  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch market data" },
      { status: 500 }
    );
  }
}
