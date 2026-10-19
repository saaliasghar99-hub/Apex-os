"use client";
import { getTrades, deleteTrade, getStats } from "@/app/hooks/useJournal";
import { useState, useEffect } from "react";
import NewTradeModal from "@/app/components/NewTradeModal";
export default function JournalPage() {
  const [open, setOpen] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<any>(null);
const [trades, setTrades] = useState(getTrades());

const [stats, setStats] = useState(getStats());
const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);

  setTrades(getTrades());

  setStats(getStats());
}, []);
if (!mounted) return null;

  return (
    <div>

      <h1 className="text-4xl font-bold text-yellow-400">
        📒 Trading Journal
      </h1>

      <p className="text-zinc-400 mt-2">
        Analyze every trade like a professional.
      </p>

      <div className="grid grid-cols-6 gap-4 mt-10">

        <div className="bg-zinc-900 rounded-2xl p-5">
          <p className="text-zinc-500">Trades</p>
         <h2 className="text-3xl font-bold mt-2">
  {stats.total}
</h2>
        </div>

        <div className="bg-zinc-900 rounded-2xl p-5">
          <p className="text-zinc-500">Win Rate</p>
          <h2 className="text-3xl font-bold text-green-400 mt-2">
  {stats.winRate}%
</h2>
        </div>

        <div className="bg-zinc-900 rounded-2xl p-5">
          <p className="text-zinc-500">Net Profit</p>
          <h2 className="text-3xl font-bold text-green-400 mt-2">
            +${stats.netProfit}







          </h2>
        </div>

        <div className="bg-zinc-900 rounded-2xl p-5">
          <p className="text-zinc-500">Best RR</p>
          <h2 className="text-3xl font-bold mt-2">
  1:{stats.bestRR}
</h2>
        </div>

        <div className="bg-zinc-900 rounded-2xl p-5">
          <p className="text-zinc-500">Average RR</p>
          <h2 className="text-3xl font-bold mt-2">
  1:{stats.averageRR}
</h2>
        </div>
        <div className="bg-zinc-900 rounded-2xl p-5">
  <p className="text-zinc-500">
    winStreak
  </p>

  <h2 className="text-3xl font-bold mt-2">
    {stats.winStreak}
  </h2>
</div>

        

      </div>

      <button
  onClick={() => setOpen(true)}
  className="mt-10 bg-yellow-400 text-black px-8 py-3 rounded-xl font-bold hover:scale-105 transition"
>
  + New Trade
</button>
<NewTradeModal
  open={open}
  onClose={() => {
    setOpen(false);
    setSelectedTrade(null);

    setTrades(getTrades());
    setStats(getStats());
  }}
  trade={selectedTrade}
/>
<div className="mt-10 space-y-4">

  {trades.length === 0 ? (

    <p className="text-zinc-500">
      No trades yet...
    </p>

  ) : (

    trades.map((trade) => (

      <div
        key={trade.id}
        className="bg-zinc-900 rounded-2xl p-5 border border-zinc-800"
      >

        <div className="flex justify-between">

          <h2 className="text-xl font-bold text-yellow-400">
            {trade.symbol}
          </h2>

          <span
            className={
              trade.result === "win"
                ? "text-green-400"
                : trade.result === "loss"
                ? "text-red-400"
                : "text-yellow-400"
            }
          >
            {trade.result.toUpperCase()}
          </span>

        </div>

        <div className="grid grid-cols-2 gap-3 mt-4 text-sm">

          <p>Entry: {trade.entry}</p>

          <p>Exit: {trade.exit}</p>

          <p>RR: {trade.rr}</p>

          <p>Date: {trade.date}</p>

        </div>
<div className="flex gap-3 mt-5">

  <button
  onClick={() => {
    setSelectedTrade(trade);
    setOpen(true);
  }}
  className="bg-blue-600 px-4 py-2 rounded-lg"
>
  ✏ Edit
</button>

  <button
  onClick={() => {
    deleteTrade(trade.id);

    setTrades(getTrades());

    setStats(getStats());
  }}
  className="bg-red-600 px-4 py-2 rounded-lg"
>
  🗑 Delete
</button>

</div>
      </div>

    ))

  )}

</div>

    </div>
  );
}
