"use client";

import { useEffect, useState } from "react";

export default function useMarketData() {
  const [data, setData] = useState<any>(null);

  async function loadData() {
    try {
      const res = await fetch("/api/market");
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadData();

    const interval = setInterval(loadData, 300000);

    return () => clearInterval(interval);
  }, []);

  return data;
}