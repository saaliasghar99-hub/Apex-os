export interface Trade {
  id: string;
  symbol: string;
  result: "win" | "loss" | "breakeven";
  entry: string;
  exit: string;
  rr: string;
  note: string;
  screenshot?: string;
  date: string;
  profit?: number;
}

const STORAGE_KEY = "apex-journal";

export function getTrades(): Trade[] {
  if (typeof window === "undefined") return [];

  const data = localStorage.getItem(STORAGE_KEY);

  console.log("LOCAL STORAGE:", data);

  return data ? JSON.parse(data) : [];
}

export function saveTrade(trade: Trade) {
  const trades = getTrades();

  trades.unshift(trade);

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(trades)
  );
}
export function deleteTrade(id: string) {
  const trades = getTrades().filter(
    (trade) => trade.id !== id
  );

  localStorage.setItem(
    "apex-journal",
    JSON.stringify(trades)
  );
}
export function getStats() {
  const trades = getTrades();

  const total = trades.length;

  const wins = trades.filter(
    (trade) => trade.result === "win"
  ).length;

  const losses = trades.filter(
    (trade) => trade.result === "loss"
  ).length;

  const winRate =
    total > 0
      ? Math.round((wins / total) * 100)
      : 0;

  const bestRR =
    trades.length > 0
      ? Math.max(
          ...trades.map((trade) =>
            Number(
              trade.rr?.replace("1:", "") || 0
            )
          )
        )
      : 0;
const averageRR =
  total > 0
    ? (
        trades.reduce(
          (sum, trade) =>
            sum + Number(trade.rr?.replace("1:", "") || 0),
          0
        ) / total
      ).toFixed(1)
    : 0;
    const winStreak = trades.reduce(
  (streak, trade) => {
    if (trade.result === "win") {
      return streak + 1;
    }

    return 0;
  },
  0
);
const netProfit = trades.reduce(
  (sum, trade) =>
    sum + Number(trade.profit|| 0),
  0
);
  return {
    total,
    wins,
    losses,
    winRate,
    bestRR,
    averageRR,
    winStreak,
    netProfit,
  };
}
export function updateTrade(updatedTrade: any) {
  const trades = getTrades().map((trade) =>
    trade.id === updatedTrade.id ? updatedTrade : trade
  );

  localStorage.setItem(
    "apex-journal",
    JSON.stringify(trades)
  );
}
