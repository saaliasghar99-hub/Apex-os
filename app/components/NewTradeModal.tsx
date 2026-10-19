"use client";
import {
  saveTrade,
  updateTrade,
  getTrades,
} from "@/app/hooks/useJournal";
import { useState, ChangeEvent, useEffect } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  trade?: any;
}

export default function NewTradeModal({
  open,
  onClose,
trade,
}: Props) {
    const [result, setResult] = useState<
  "win" | "loss" | "breakeven"
>("win");
const [preview, setPreview] = useState<string | null>(null);
const [symbol, setSymbol] = useState("XAUUSD");
const [date, setDate] = useState("");
const [entry, setEntry] = useState("");
const [exit, setExit] = useState("");
const [sl, setSL] = useState("");
const [tp, setTP] = useState("");
const [rr, setRR] = useState("");
const [profit, setProfit] = useState("");
const [note, setNote] = useState("");
useEffect(() => {
  if (!trade) return;

  setSymbol(trade.symbol ?? "");
  setDate(trade.date ?? "");
  setEntry(trade.entry ?? "");
  setExit(trade.exit ?? "");
  setSL(trade.sl ?? "");
  setTP(trade.tp ?? "");
  setRR(trade.rr ?? "");
  setNote(trade.note ?? "");
  setResult(trade.result ?? "win");
  setPreview(trade.screenshot ?? null);
}, [trade]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-zinc-900 border border-zinc-700 rounded-3xl p-8 w-[700px] max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold text-yellow-400">
            New Trade
          </h2>

          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-2 gap-5 mt-8">

          <select
  value={symbol}
  onChange={(e) => setSymbol(e.target.value)}
  className="bg-zinc-800 rounded-xl p-4 outline-none"
>
            <option>XAUUSD</option>
            <option>BTCUSD</option>
            <option>ETHUSD</option>
            <option>NAS100</option>
            <option>US30</option>
            <option>EURUSD</option>
            <option>GBPUSD</option>
          </select>

         <input
  type="date"
  value={date}
  onChange={(e) => setDate(e.target.value)}

            className="bg-zinc-800 rounded-xl p-4 outline-none"
          />

          <input
  placeholder="Entry Price"
  value={entry}
  onChange={(e) => setEntry(e.target.value)}
            className="bg-zinc-800 rounded-xl p-4 outline-none"
          />
<input
  placeholder="Stop Loss"
  value={sl}
  onChange={(e) => setSL(e.target.value)}
  className="bg-zinc-800 rounded-xl p-4 outline-none"
/>

<input
  placeholder="Take Profit"
  value={tp}
  onChange={(e) => setTP(e.target.value)}
  className="bg-zinc-800 rounded-xl p-4 outline-none"
/>

          <input
  placeholder="Exit Price"
  value={exit}
  onChange={(e) => setExit(e.target.value)}
  className="bg-zinc-800 rounded-xl p-4 outline-none"
/>
<input
  placeholder="Profit / Loss ($)"
  value={profit}
  onChange={(e) => setProfit(e.target.value)}
  className="bg-zinc-800 rounded-xl p-4 outline-none"
/>

          <input
  placeholder="Risk Reward (1:3)"
  value={rr}
  onChange={(e) => setRR(e.target.value)}
  className="bg-zinc-800 rounded-xl p-4 outline-none"
/>

        </div>

        {/* Trade Result */}
        <div className="mt-6">
          <p className="mb-3 text-zinc-400">
            Trade Result
          </p>

          <div className="flex gap-4">

  <button
    onClick={() => setResult("win")}
    className={`px-6 py-3 rounded-xl transition ${
      result === "win"
        ? "bg-green-500 text-white"
        : "bg-zinc-700"
    }`}
  >
    🟢 Win
  </button>

  <button
    onClick={() => setResult("loss")}
    className={`px-6 py-3 rounded-xl transition ${
      result === "loss"
        ? "bg-red-500 text-white"
        : "bg-zinc-700"
    }`}
  >
    🔴 Loss
  </button>

  <button
    onClick={() => setResult("breakeven")}
    className={`px-6 py-3 rounded-xl transition ${
      result === "breakeven"
        ? "bg-yellow-500 text-black"
        : "bg-zinc-700"
    }`}
  >
    ⚪ Breakeven
  </button>

</div>
        </div>

        {/* Screenshot */}

<div className="mt-6">

  <p className="mb-3 text-zinc-400">
    Screenshot
  </p>

  <input
    type="file"
    accept="image/*"
    className="bg-zinc-800 p-4 rounded-xl w-full"
    onChange={(e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setPreview(URL.createObjectURL(file));
    }}
  />

  {preview && (
    <img
      src={preview}
      alt="Trade Screenshot"
      className="mt-5 rounded-xl border border-zinc-700 max-h-72 w-full object-cover"
    />
  )}

</div>

        {/* Notes */}
        <textarea
          value={note}
onChange={(e) => setNote(e.target.value)}
          className="bg-zinc-800 rounded-xl p-4 outline-none w-full mt-6 h-40"
        />

        {/* Buttons */}
        <div className="flex justify-end gap-4 mt-8">
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-xl bg-zinc-700"
          >
            Cancel
          </button>

<button
 onClick={() => {
    const tradeData = {
      id: trade?.id ?? crypto.randomUUID(),
      symbol,
      result,
      entry,
      exit,
      rr,
      note,
      profit: Number(profit),
      screenshot: preview ?? undefined,
      date,
      sl,
      tp,
    };

    if (trade) {
  updateTrade(tradeData);
  alert("Trade Updated ✅");
} else {
  saveTrade(tradeData);

alert("Trade Saved ✅");
}

onClose();
  }}
  className="px-6 py-3 rounded-xl bg-yellow-400 text-black font-bold"
>
  Save Trade
</button>
        </div>

      </div>
    </div>
  );
}
