"use client";

import { useEffect, useState } from "react";
import {
  getTrades,
  getStats,
} from "@/app/hooks/useJournal";
export default function AnalyticsPage() {
    const [trades, setTrades] = useState<any[]>([]);
const [mounted, setMounted] = useState(false);
const [stats, setStats] = useState<any>(null);


useEffect(() => {
  setMounted(true);

  setTrades(getTrades());
  setStats(getStats());
}, []);

if (!mounted) return null;
const totalProfit = stats?.netProfit ?? 0;
const averageRR = stats?.averageRR ?? 0;

const symbolProfits = trades.reduce(
  (acc: Record<string, number>, trade: any) => {
    const symbol = trade.symbol;

    acc[symbol] =
      (acc[symbol] || 0) +
      Number(trade.profit || 0);

    return acc;
  },
  {}
);

const bestSymbol =
  Object.keys(symbolProfits).length > 0
    ? Object.entries(symbolProfits).sort(
        (a, b) => Number(b[1]) - Number(a[1])
      )[0][0]
    : "-";
const totalTrades = trades.length;

const winningTrades = trades.filter(
  (trade: any) => trade.result === "win"
).length;

const winRate =
  totalTrades > 0
    ? Math.round((winningTrades / totalTrades) * 100)
    : 0;
const performanceScore = Math.min(
  100,
  Math.round(
    (winRate * 0.5) +
    (Math.min(Number(averageRR), 5) / 5 * 30) +
    (totalProfit > 0 ? 20 : 0)
  )
);

  return (
    <main className="min-h-screen bg-black text-white p-8">
      
      <h1 className="text-4xl font-bold text-yellow-400">
        🤖 AI Analytics
      </h1>

      <p className="text-zinc-400 mt-2 mb-8">
        AI-powered trading performance analysis
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <p className="text-zinc-500">Total Trades</p>
          <h2 className="text-3xl font-bold mt-2">
            {totalTrades}
          </h2>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <p className="text-zinc-500">Win Rate</p>
          <h2 className="text-3xl font-bold mt-2 text-green-400">
           {winRate}%
          </h2>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <p className="text-zinc-500">Total P&L</p>
          <h2
  className={`text-3xl font-bold mt-2 ${
    totalProfit >= 0
      ? "text-green-400"
      : "text-red-400"
  }`}
>
  {totalProfit >= 0 ? "+" : "-"}${Math.abs(totalProfit)}
</h2>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <p className="text-zinc-500">Average R:R</p>
          <h2 className="text-3xl font-bold mt-2">
  1:{averageRR}
</h2>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <p className="text-zinc-500">AI Performance Score</p>
          <h2 className="text-3xl font-bold mt-2 text-yellow-400">
  {performanceScore} / 100
</h2>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <p className="text-zinc-500">Best Symbol</p>
         <h2 className="text-3xl font-bold mt-2 text-yellow-400">
  {bestSymbol}
</h2>
        </div>

    

     

</div>

    </main>
  );
}