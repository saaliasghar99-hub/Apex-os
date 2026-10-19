import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.TWELVEDATA_API_KEY;

  try {
    const url =
      "https://api.twelvedata.com/economic_calendar?apikey=" +
      apiKey;

    const res = await fetch(url, {
      cache: "no-store",
    });

    const data = await res.json();

    console.log("Twelve Data Calendar:", data);

    return NextResponse.json(data);

  } catch (error) {
    console.error("Calendar Error:", error);

    return NextResponse.json(
      { error: "TwelveData Calendar failed" },
      { status: 500 }
    );
  }
}