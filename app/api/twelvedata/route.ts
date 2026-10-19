import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.TWELVEDATA_API_KEY;

  try {
    const gold = await fetch(
      "https://api.twelvedata.com/price?symbol=XAU/USD&apikey=" + apiKey,
      {
        next: {
          revalidate: 600,
        },
      }
    );

    const bitcoin = await fetch(
      "https://api.twelvedata.com/price?symbol=BTC/USD&apikey=" + apiKey,
      {
        next: {
          revalidate: 600,
        },
      }
    );

    const goldData = await gold.json();
    const bitcoinData = await bitcoin.json();

    return NextResponse.json({
      gold: goldData,
      bitcoin: bitcoinData,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "TwelveData failed" },
      { status: 500 }
    );
  }
}