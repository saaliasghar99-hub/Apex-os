"use client";

import { getStats, getTrades } from "@/app/hooks/useJournal";
import useMarketData from "@/app/hooks/useMarketData";
import MarketCard from "@/app/components/MarketCard";
import { useAuth } from "@/app/hooks/useAuth";
import { getSettings, saveSettings } from "@/app/hooks/useSettings";
import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-900 border border-yellow-400 rounded-xl p-3 shadow-xl">
        <p className="text-yellow-400 font-bold">
          Trade #{label}
        </p>

        <p className="text-white">
          Balance:
          <span className="text-green-400 ml-2">
            ${Number(payload[0].value).toLocaleString()}
          </span>
        </p>
      </div>
    );
  }

  return null;
};

export default function Home() {
  const { user, loading } = useAuth();

  const [editingBalance, setEditingBalance] = useState(false);
  const [balance, setBalance] = useState(0);
  const [stats, setStats] = useState<any>(null);
  const [twelve, setTwelve] = useState<any>(null);

  const market = useMarketData();

  useEffect(() => {
    setBalance(getSettings().startingBalance);
    setStats(getStats());
  }, []);

  useEffect(() => {
    async function loadTwelve() {
      try {
        const res = await fetch("/api/twelvedata");
        const data = await res.json();
        setTwelve(data);
      } catch (error) {
        console.error("TWELVEDATA_ERROR:", error);
      }
    }

    loadTwelve();

    const interval = setInterval(loadTwelve, 600000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-yellow-400">
          Checking authentication...
        </p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-yellow-400">
          Redirecting to login...
        </p>
      </main>
    );
  }

  if (!stats) return null;

  const trades = getTrades().slice(-5).reverse();

  const chartData = (() => {
    const allTrades = getTrades();

    let current = balance;

    const data = [
      {
        trade: "Start",
        balance: current,
      },
    ];

    allTrades.forEach((trade: any, index: number) => {
      current += Number(trade.profit);

      data.push({
        trade: `${index + 1}`,
        balance: current,
      });
    });

    return data;
  })();

  const lineColor =
    chartData.length > 1 &&
    chartData[chartData.length - 1].balance >= balance
      ? "#22C55E"
      : "#EF4444";

  const highestBalance = Math.max(
    ...chartData.map((item) => item.balance)
  );

  const currentBalance =
    chartData[chartData.length - 1]?.balance ?? balance;

  console.log("Market Data:", market);

  return (
    <main className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl sm:text-4xl font-bold">
            Dashboard
          </h2>

          <p className="text-zinc-500 mt-1 text-sm sm:text-base">
            Welcome back to APEX OS
          </p>
        </div>

        <span className="text-green-400 font-bold text-sm sm:text-base">
          🟢 LIVE
        </span>
      </div>

      {/* Market Cards */}
      <div className="mt-6 sm:mt-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <MarketCard
            name="Gold"
            price={
              twelve?.gold?.price
                ? `$${twelve.gold.price}`
                : "Loading..."
            }
            change="LIVE"
            icon="🟡"
          />

          <MarketCard
            name="Bitcoin"
            price={
              twelve?.bitcoin?.price
                ? `$${Number(
                    twelve.bitcoin.price
                  ).toLocaleString()}`
                : "Loading..."
            }
            change="LIVE"
            icon="₿"
            positive={true}
          />
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-6 sm:mt-8">

        {/* Balance */}
        <div className="bg-zinc-900 rounded-2xl p-5 sm:p-6 border border-zinc-800">
          <p className="text-zinc-500">
            Balance
          </p>

          {editingBalance ? (
            <div className="flex gap-2 mt-4">
              <input
                type="number"
                value={balance}
                onChange={(e) =>
                  setBalance(Number(e.target.value))
                }
                className="bg-zinc-800 rounded-xl p-3 w-full min-w-0 outline-none focus:border-yellow-400"
              />

              <button
                type="button"
                onClick={() => {
                  saveSettings({
                    startingBalance: balance,
                  });

                  setEditingBalance(false);
                }}
                className="bg-yellow-400 text-black px-4 rounded-xl font-bold"
              >
                Save
              </button>
            </div>
          ) : (
            <div className="flex justify-between items-center gap-3 mt-4">
              <h2 className="text-2xl sm:text-3xl font-bold truncate">
                ${balance.toLocaleString()}
              </h2>

              <button
                type="button"
                onClick={() => setEditingBalance(true)}
                className="bg-zinc-700 px-3 py-2 rounded-xl text-sm shrink-0"
              >
                ✏ Edit
              </button>
            </div>
          )}
        </div>

        {/* Win Rate */}
        <div className="bg-zinc-900 rounded-2xl p-5 sm:p-6 border border-zinc-800">
          <p className="text-zinc-500">
            Win Rate
          </p>

          <h2 className="text-2xl sm:text-3xl text-green-400 mt-3">
            {stats.winRate}%
          </h2>
        </div>

        {/* Trades */}
        <div className="bg-zinc-900 rounded-2xl p-5 sm:p-6 border border-zinc-800">
          <p className="text-zinc-500">
            Trades
          </p>

          <h2 className="text-2xl sm:text-3xl mt-3">
            {stats.total}
          </h2>
        </div>

        {/* Net Profit */}
        <div className="bg-zinc-900 rounded-2xl p-5 sm:p-6 border border-zinc-800">
          <p className="text-zinc-500">
            Net Profit
          </p>

          <h2 className="text-2xl sm:text-3xl text-yellow-400 mt-3">
            ${stats.netProfit}
          </h2>
        </div>
      </div>

      {/* Equity Curve */}
      <div className="bg-zinc-900 rounded-2xl p-4 sm:p-6 mt-6 sm:mt-8 border border-zinc-800">

        {/* Chart Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-5 sm:mb-6">

          <h2 className="text-lg sm:text-xl font-bold text-yellow-400">
            📈 Equity Curve
          </h2>

          <div className="grid grid-cols-3 gap-3 sm:flex sm:gap-8 text-xs sm:text-sm">

            <div>
              <p className="text-zinc-500">
                Current
              </p>

              <p className="text-green-400 font-bold mt-1">
                ${currentBalance.toLocaleString()}
              </p>
            </div>

            <div>
              <p className="text-zinc-500">
                Highest
              </p>

              <p className="text-yellow-400 font-bold mt-1">
                ${highestBalance.toLocaleString()}
              </p>
            </div>

            <div>
              <p className="text-zinc-500">
                Profit
              </p>

              <p className="text-green-400 font-bold mt-1">
                ${stats.netProfit}
              </p>
            </div>

          </div>
        </div>

        {/* Chart */}
        <div className="w-full h-[300px] sm:h-[400px]">

          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 10,
                right: 5,
                left: -15,
                bottom: 5,
              }}
            >

              <CartesianGrid
                stroke="#2A2A2A"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="trade"
                tick={{
                  fill: "#A1A1AA",
                  fontSize: 11,
                }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tick={{
                  fill: "#A1A1AA",
                  fontSize: 11,
                }}
                axisLine={false}
                tickLine={false}
                width={55}
              />

              <Tooltip
                content={<CustomTooltip />}
              />

              <defs>
                <linearGradient
                  id="colorBalance"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={lineColor}
                    stopOpacity={0.35}
                  />

                  <stop
                    offset="100%"
                    stopColor={lineColor}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <Area
                type="monotone"
                dataKey="balance"
                stroke="none"
                fill="url(#colorBalance)"
              />

              <Line
                type="monotone"
                dataKey="balance"
                stroke={lineColor}
                strokeWidth={3}
                dot={{
                  r: 4,
                  fill: lineColor,
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 7,
                  fill: lineColor,
                  stroke: "#FACC15",
                  strokeWidth: 3,
                }}
                isAnimationActive={true}
                animationDuration={1200}
              />

            </LineChart>
          </ResponsiveContainer>

        </div>
      </div>

      {/* Recent Trades */}
      <div className="mt-8 sm:mt-12">

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-bold">
            Recent Trades
          </h2>
        </div>

        <div className="space-y-3">

          {trades.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 text-zinc-500">
              No trades yet.
            </div>
          ) : (
            trades.map((trade) => (
              <div
                key={trade.id}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-4"
              >

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                  <div className="min-w-0">
                    <p className="font-bold">
                      {trade.symbol}
                    </p>

                    <p className="text-zinc-500 text-sm mt-1">
                      {trade.date}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6">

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

                    <span className="text-yellow-400">
                      RR {trade.rr}
                    </span>

                  </div>

                </div>

              </div>
            ))
          )}

        </div>
      </div>
    </main>
  );
}