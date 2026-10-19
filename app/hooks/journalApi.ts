import { Trade } from "./useJournal";

const API = "http://localhost:4000/trades";

export async function getTradesApi(): Promise<Trade[]> {
  const res = await fetch(API);
  return await res.json();
}

export async function saveTradeApi(trade: Trade) {
  await fetch(API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(trade),
  });
}