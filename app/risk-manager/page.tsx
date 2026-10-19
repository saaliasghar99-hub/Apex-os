"use client";

import { useMemo, useState } from "react";

export default function RiskManagerPage() {
  const [balance, setBalance] = useState("");
  const [stopLoss, setStopLoss] = useState("");
  const [risk, setRisk] = useState("");

  const lotSize = useMemo(() => {
    const sl = Number(stopLoss);
    const riskAmount = Number(risk);

    if (!sl || !riskAmount || sl <= 0 || riskAmount <= 0) {
      return 0;
    }

    const lot = riskAmount / (sl * 100);

    return Math.floor(lot * 100) / 100;
  }, [stopLoss, risk]);

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold">
            🛡️ Risk Manager
          </h1>

          <p className="text-zinc-500 mt-2">
            Calculate your XAUUSD position size based on your risk.
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 sm:p-8">

          {/* Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

            {/* Balance */}
            <div>
              <label className="block text-sm text-zinc-400 mb-2">
                Account Balance
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
                  $
                </span>

                <input
                  type="number"
                  min="0"
                  value={balance}
                  onChange={(e) => setBalance(e.target.value)}
                  placeholder="10,000"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl py-3 pl-9 pr-4 outline-none focus:border-yellow-400 transition"
                />
              </div>
            </div>

            {/* Stop Loss */}
            <div>
              <label className="block text-sm text-zinc-400 mb-2">
                Stop Loss Distance
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
                  $
                </span>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  placeholder="10"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl py-3 pl-9 pr-4 outline-none focus:border-yellow-400 transition"
                />
              </div>
            </div>

            {/* Risk */}
            <div>
              <label className="block text-sm text-zinc-400 mb-2">
                Risk
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
                  $
                </span>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={risk}
                  onChange={(e) => setRisk(e.target.value)}
                  placeholder="50"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl py-3 pl-9 pr-4 outline-none focus:border-yellow-400 transition"
                />
              </div>
            </div>

          </div>

          {/* Result */}
          <div className="mt-8 bg-black border border-yellow-400/30 rounded-2xl p-6 text-center">

            <p className="text-zinc-500 text-sm uppercase tracking-wider">
              XAUUSD Recommended Lot Size
            </p>

            <div className="mt-3">
              <span className="text-5xl sm:text-6xl font-bold text-yellow-400">
                {lotSize.toFixed(2)}
              </span>

              <span className="text-zinc-500 ml-3">
                LOT
              </span>
            </div>

            {lotSize > 0 && (
              <p className="text-zinc-500 text-sm mt-4">
                Maximum planned loss: ${Number(risk).toFixed(2)}
              </p>
            )}

          </div>

          {/* Example */}
          <div className="mt-6 rounded-xl bg-zinc-800/50 p-4">
            <p className="text-sm text-zinc-400">
              Example:
            </p>

            <p className="text-sm text-zinc-500 mt-1">
              $10,000 balance • $10 stop loss • $50 risk →{" "}
              <span className="text-yellow-400 font-bold">
                0.05 LOT
              </span>
            </p>
          </div>

        </div>
      </div>
    </main>
  );
}