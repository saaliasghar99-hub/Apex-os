"use client";

import { useEffect, useRef, useState } from "react";
import {
  createChart,
  CandlestickSeries,
  type CandlestickData,
} from "lightweight-charts";

export default function CandlestickChart({
  symbol,
}: {
  symbol: string;
}) {
  const [interval, setChartInterval] = useState("5min");
  const chartContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: 400,

      layout: {
        background: {
          color: "#09090b",
        },
        textColor: "#a1a1aa",
      },

      grid: {
        vertLines: {
          color: "#27272a",
        },
        horzLines: {
          color: "#27272a",
        },
      },

      crosshair: {
        mode: 0,
        vertLine: {
          width: 1,
          color: "#eab208",
          style: 0,
          labelBackgroundColor: "#EAB308",
        },
        horzLine: {
          width: 1,
          color: "#EAB308",
          style: 0,
          labelBackgroundColor: "#EAB308",
        },
      },

      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },

      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: true,
      },

      handleScale: {
        mouseWheel: true,
        pinch: true,
        axisPressedMouseMove: true,
        axisDoubleClickReset: true,
      },
    });

    const candlestickSeries = chart.addSeries(
      CandlestickSeries,
      {
        upColor: "#22c55e",
        downColor: "#ef4444",
        borderVisible: false,
        wickUpColor: "#22c55e",
        wickDownColor: "#ef4444",
      }
    );

    async function loadCandles() {
      try {
        const res = await fetch(
          `/api/market/candles?symbol=${encodeURIComponent(
            symbol
          )}&interval=${interval}`
        );

        const data = (await res.json()) as {
          values?: Array<{
            datetime?: string;
            open?: string | number;
            high?: string | number;
            low?: string | number;
            close?: string | number;
          }>;
        };

        if (data.values) {
          const formattedData: CandlestickData[] = data.values
  .map((item) => ({
    time: Math.floor(
      new Date(item.datetime ?? "").getTime() / 1000
    ) as CandlestickData["time"],
    open: Number(item.open),
    high: Number(item.high),
    low: Number(item.low),
    close: Number(item.close),
  }))
  .reverse();

          candlestickSeries.setData(formattedData);

          chart.timeScale().fitContent();
        }
      } catch (error) {
        console.error("Failed to load candles:", error);
      }
    }

    loadCandles();

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, [symbol, interval]);

  return (
    <div className="w-full">
      <div className="flex gap-2 mb-3">
        <button
          onClick={() => setChartInterval("5min")}
          className={`px-3 py-1 rounded-lg ${
            interval === "5min"
              ? "bg-yellow-500 text-black"
              : "bg-zinc-800 text-white"
          }`}
        >
          5m
        </button>

        <button
          onClick={() => setChartInterval("15min")}
          className={`px-3 py-1 rounded-lg ${
            interval === "15min"
              ? "bg-yellow-500 text-black"
              : "bg-zinc-800 text-white"
          }`}
        >
          15m
        </button>

        <button
          onClick={() => setChartInterval("1h")}
          className={`px-3 py-1 rounded-lg ${
            interval === "1h"
              ? "bg-yellow-500 text-black"
              : "bg-zinc-800 text-white"
          }`}
        >
          1H
        </button>

        <button
          onClick={() => setChartInterval("4h")}
          className={`px-3 py-1 rounded-lg ${
            interval === "4h"
              ? "bg-yellow-500 text-black"
              : "bg-zinc-800 text-white"
          }`}
        >
          4H
        </button>

        <button
          onClick={() => setChartInterval("1day")}
          className={`px-3 py-1 rounded-lg ${
            interval === "1day"
              ? "bg-yellow-500 text-black"
              : "bg-zinc-800 text-white"
          }`}
        >
          1D
        </button>
      </div>

      <div
        ref={chartContainerRef}
        className="w-full rounded-xl overflow-hidden border border-zinc-800"
      />
    </div>
  );
}