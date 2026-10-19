"use client";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import CandlestickChart from "../../components/CandlestickChart";

export default function MarketDetails() {

  const params = useParams();
  const [marketData, setMarketData] = useState<any>(null);
  const symbol = String(params.symbol);
 const apiSymbol =
  symbol === "XAUUSD"
    ? "XAU/USD"
    : symbol === "BTCUSD"
    ? "BTC/USD"
    : symbol === "EURUSD"
    ? "EUR/USD"
    : symbol === "GBPUSD"
    ? "GBP/USD"
    : symbol === "NAS100"
    ? "NDX"
    : symbol === "US30"
? "DJIA"
    : symbol;
  useEffect(() => {

  async function loadMarket() {

    const res = await fetch(`/api/market?symbol=${apiSymbol}`);

    const data = await res.json();

    setMarketData(data);

  }

  loadMarket();

}, [params.symbol]);

  return (

    <main className="min-h-screen bg-black text-white p-8 w-full">

      <h1 className="text-4xl font-bold text-yellow-400 mb-6">

        {params.symbol}

      </h1>

      <div className="bg-zinc-900 rounded-2xl p-10 w-full">

        <div className="grid grid-cols-4 gap-4 mt-6">

  <div className="bg-zinc-800 rounded-xl p-4">
    <p className="text-zinc-500">Price</p>
    <h2 className="text-2xl font-bold">
      {marketData?.close ?? "Loading..."}
    </h2>
  </div>

  <div className="bg-zinc-800 rounded-xl p-4">
    <p className="text-zinc-500">High</p>
    <h2 className="text-2xl font-bold">
      {marketData?.high ?? "Loading..."}
    </h2>
  </div>

  <div className="bg-zinc-800 rounded-xl p-4">
    <p className="text-zinc-500">Low</p>
    <h2 className="text-2xl font-bold">
      {marketData?.low ?? "Loading..."}
    </h2>
  </div>

  <div className="bg-zinc-800 rounded-xl p-4">
    <p className="text-zinc-500">Open</p>
    <h2 className="text-2xl font-bold">
      {marketData?.open ?? "Loading..."}
    </h2>
  </div>
  <div className="bg-zinc-800 rounded-xl p-4">
  <p className="text-zinc-500">Previous Close</p>

  <h2 className="text-2xl font-bold">
    {marketData?.previous_close ?? "Loading..."}
  </h2>
</div>
<div className="mt-8 col-span-4">
  <CandlestickChart symbol={apiSymbol} />
</div>
</div>


      </div>

    </main>

  );

}