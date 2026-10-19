"use client";

import { useEffect, useState } from "react";
export default function NewsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

useEffect(() => {
  async function loadEvents() {
    const maxRetries = 3;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        setLoading(true);
        setError(false);

       const res = await fetch("/api/news", {
  cache: "no-store",
});

        if (!res.ok) {
          throw new Error("Failed to fetch news");
        }

        const data = await res.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid news data");
        }

        setEvents(data);
        setLoading(false);
        return;

      } catch (err) {
        console.error(`News API attempt ${attempt} failed:`, err);

        if (attempt < maxRetries) {
          await new Promise((resolve) =>
            setTimeout(resolve, attempt * 2000)
          );
        }
      }
    }

    setLoading(false);
    setError(true);
  }

  loadEvents();
}, []);
  return (
    <main className="min-h-screen bg-black text-white p-8">

      <div className="mb-8">
  <h1 className="text-4xl font-bold text-yellow-400">
    📰 News Center
  </h1>

  <p className="text-zinc-500 mt-2">
    Real-time market news and high-impact economic events.
  </p>
  {loading && (
  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
    <p className="text-zinc-400">
      ⏳ Loading latest market news...
    </p>
  </div>
)}

{error && !loading && (
  <div className="bg-zinc-900 border border-red-900 rounded-2xl p-8 text-center">
    <p className="text-red-400 font-bold">
      ⚠️ Failed to load news
    </p>

    <p className="text-zinc-500 mt-2">
      Please refresh the page and try again.
    </p>
  </div>
)}
</div>

      <div className="space-y-6">

        {events.map((event, index) => (
  <div
    key={event.uuid ?? `${event.title}-${event.date}-${event.time}-${index}`}
    className="bg-zinc-900 rounded-2xl p-6"
  >

    <div className="flex justify-between items-center">

      <h2 className="text-xl font-bold">
        {event.title}
      </h2>

      <span
        className={
          event.impact === "High"
            ? "text-red-400 font-bold"
            : "text-orange-400 font-bold"
        }
      >
        {event.impact}
      </span>

    </div>


   <div className="mt-4">

  <p className="text-zinc-300 leading-relaxed">
    {event.description || "No description available for this news."}
  </p>

  <div className="flex justify-between items-center mt-5">

    <div className="flex flex-col gap-1">

  <span className="text-sm text-zinc-500">
    🏢 {event.source || "Unknown Source"}
  </span>

  <span className="text-xs text-zinc-600">
    🕐{" "}
    {event.published_at
      ? new Date(event.published_at).toLocaleString()
      : "Unknown time"}
  </span>

</div>

    <a
      href={event.url}
      target="_blank"
      rel="noopener noreferrer"
      className="text-yellow-400 font-bold hover:text-yellow-300 transition"
    >
      Read Full News →
    </a>

  </div>

</div>

  </div>

))}
      </div>

    </main>
  );
}