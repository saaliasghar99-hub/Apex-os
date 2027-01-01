"use client";

import { useState } from "react";

const markets = [
  { symbol: "XAUUSD", name: "Gold / US Dollar", price: "4,218.60", change: "+1.24%", up: true, icon: "Au" },
  { symbol: "BTCUSD", name: "Bitcoin", price: "108,462.20", change: "+2.81%", up: true, icon: "₿" },
  { symbol: "EURUSD", name: "Euro / US Dollar", price: "1.16482", change: "-0.18%", up: false, icon: "€" },
  { symbol: "NAS100", name: "Nasdaq 100", price: "24,815.40", change: "+0.67%", up: true, icon: "N" },
];

const bars = [32, 39, 35, 46, 41, 51, 45, 55, 49, 42, 58, 53, 64, 55, 60, 49, 57, 68, 61, 73, 66, 78, 70, 83, 75, 89, 79, 93, 84, 96, 88, 100, 91, 105, 98, 111, 103, 116, 108, 120, 113, 126, 118, 132, 123, 138, 129, 135];

export default function PreviewPage() {
  const [active, setActive] = useState("Overview");
  const [symbol, setSymbol] = useState("XAUUSD");
  const [period, setPeriod] = useState("1H");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    { role: "ai", text: "Welcome back. Your workspace is ready. Ask me to analyze a setup, review risk, or summarize the market." },
  ]);

  const nav = [
    { section: "WORKSPACE", items: [{ icon: "◫", name: "Overview" }, { icon: "⌁", name: "Markets" }, { icon: "◷", name: "Economic calendar" }] },
    { section: "TRADING", items: [{ icon: "▤", name: "Journal" }, { icon: "⌗", name: "Risk manager" }, { icon: "◈", name: "Analytics" }] },
    { section: "INTELLIGENCE", items: [{ icon: "✳", name: "AI assistant" }, { icon: "◉", name: "News feed" }] },
  ];

  function sendMessage() {
    const value = message.trim();
    if (!value) return;
    setMessages((old) => [
      ...old,
      { role: "user", text: value },
      { role: "ai", text: "This is the APEX preview workspace. AI analysis will connect to your existing assistant when the redesigned interface is integrated." },
    ]);
    setMessage("");
  }

  return (
    <main className="apx min-h-screen bg-[#080a0d] text-[#e8e9eb]">
      <style jsx global>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #080a0d; }
        .apx { font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
        .apx-scroll::-webkit-scrollbar { width: 4px; }
        .apx-scroll::-webkit-scrollbar-thumb { background: #30343b; border-radius: 8px; }
        .apx-grid { background-image: linear-gradient(#ffffff05 1px, transparent 1px), linear-gradient(90deg,#ffffff05 1px,transparent 1px); background-size: 35px 35px; }
        .apx-panel { background: linear-gradient(145deg, #12161c, #0d1015); border: 1px solid #242a32; border-radius: 13px; }
        .apx-label { color: #858d99; font-size: 10px; font-weight: 650; letter-spacing: .13em; text-transform: uppercase; }
        .apx-nav { color: #858d99; transition: all .15s; }
        .apx-nav:hover, .apx-nav-active { color: #f0c875; background: #e9bd6310; }
        .apx-gold { color: #edc879; }
        .apx-button { border: 1px solid #343a43; background: #171b21; border-radius: 7px; padding: 7px 11px; font-size: 11px; transition: .15s; }
        .apx-button:hover { border-color: #d7b76f; color: #f1d28e; }
        .apx-input { outline: none; background: #0b0e12; border: 1px solid #282e37; border-radius: 7px; color: #e8e9eb; }
        .apx-input:focus { border-color: #a98b4c; }
      `}</style>

      <div className="flex min-h-screen">
        <aside className="hidden w-[226px] shrink-0 border-r border-[#242a32] bg-[#0b0d11] px-4 py-5 lg:flex lg:flex-col">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d7b76f66] bg-[#d7b76f12] text-lg font-bold text-[#edc879]">A</div>
            <div>
              <div className="text-[15px] font-bold tracking-[.2em]">APEX<span className="font-normal text-[#edc879]"> OS</span></div>
              <div className="mt-1 text-[9px] tracking-[.17em] text-[#69717d]">TRADING INTELLIGENCE</div>
            </div>
          </div>

          <button className="mt-8 flex items-center gap-2 rounded-lg border border-[#2b313a] bg-[#11151a] px-3 py-2.5 text-left text-xs text-[#a6adb7]">
            <span className="text-[#edc879]">⌕</span> Search workspace
            <span className="ml-auto rounded border border-[#333943] px-1.5 py-0.5 text-[9px]">⌘ K</span>
          </button>

          <div className="mt-8 space-y-7">
            {nav.map((group) => (
              <section key={group.section}>
                <div className="apx-label mb-2 px-3">{group.section}</div>
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <button key={item.name} onClick={() => setActive(item.name)} className={`apx-nav flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[12px] ${active === item.name ? "apx-nav-active" : ""}`}>
                      <span className="w-4 text-center text-sm">{item.icon}</span>
                      {item.name}
                      {item.name === "AI assistant" && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#edc879]" />}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-auto">
            <div className="mb-4 rounded-xl border border-[#303039] bg-gradient-to-br from-[#211f19] to-[#101216] p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold"><span className="text-[#edc879]">✳</span> APEX Intelligence</div>
              <p className="mt-2 text-[10px] leading-5 text-[#858d99]">Your trading workspace, connected to your decisions.</p>
              <div className="mt-3 flex items-center gap-2 text-[9px] text-[#c7ad72]"><span className="h-1.5 w-1.5 rounded-full bg-[#d9b86f]" /> PREVIEW MODE</div>
            </div>
            <div className="flex items-center gap-3 border-t border-[#242a32] pt-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#29271f] text-xs font-semibold text-[#edc879]">A</div>
              <div className="min-w-0"><div className="text-xs font-medium">Trader workspace</div><div className="mt-1 text-[10px] text-[#737b87]">Personal account</div></div>
              <span className="ml-auto text-[#737b87]">···</span>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="flex min-h-[66px] flex-wrap items-center justify-between gap-3 border-b border-[#242a32] bg-[#0b0d11]/90 px-5 py-3 md:px-8">
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-[#747d89]">WORKSPACE</span><span className="text-[#3a4049]">/</span>
              <span className="text-sm font-medium">{active}</span>
              <span className="ml-1 rounded border border-[#d7b76f40] bg-[#d7b76f0c] px-2 py-1 text-[9px] tracking-wider text-[#d9ba77]">DESIGN PREVIEW</span>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <div className="hidden items-center gap-2 text-[#929aa5] sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-[#62c6a0]" /> Interface online</div>
              <div className="hidden h-5 w-px bg-[#2b3038] sm:block" />
              <button className="apx-button">⌕ Search</button>
              <button className="apx-button">◷ Activity</button>
              <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#343a43] text-[#d9ba77]">A</button>
            </div>
          </header>

          <div className="apx-scroll max-h-[calc(100vh-66px)] overflow-y-auto px-4 py-6 md:px-8 md:py-7">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="apx-label mb-2">MONDAY · TRADING DESK</div>
                <h1 className="text-2xl font-semibold tracking-tight md:text-[30px]">Market overview<span className="text-[#edc879]">.</span></h1>
                <p className="mt-2 text-xs text-[#858d99]">A clearer view of your markets, risk and decisions.</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="apx-button">Export report ↗</button>
                <button className="rounded-lg bg-[#edc879] px-3.5 py-2.5 text-xs font-semibold text-[#15130e]">＋ New analysis</button>
              </div>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
              {[
                { label: "Account balance", value: "$10,482.60", delta: "+4.82% this month", icon: "◈" },
                { label: "Net P&L", value: "+$482.60", delta: "Since period start", icon: "↗" },
                { label: "Win rate", value: "68.4%", delta: "32 closed trades", icon: "◎" },
                { label: "Risk exposure", value: "1.20%", delta: "Within your limits", icon: "⌗" },
              ].map((stat) => (
                <div key={stat.label} className="apx-panel p-4 md:p-5">
                  <div className="flex items-center justify-between"><span className="apx-label">{stat.label}</span><span className="text-base text-[#bca267]">{stat.icon}</span></div>
                  <div className="mt-4 text-xl font-semibold tracking-tight md:text-2xl">{stat.value}</div>
                  <div className="mt-2 text-[10px] text-[#7d8792]"><span className="mr-1 text-[#68c8a2]">●</span>{stat.delta}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 2xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">
              <section className="apx-panel min-w-0 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252b33] px-5 py-4">
                  <div>
                    <div className="apx-label mb-2">MARKET CHART</div>
                    <div className="flex items-center gap-3"><h2 className="text-base font-semibold">{symbol}</h2><span className="text-[11px] text-[#7d8792]">{markets.find(m => m.symbol === symbol)?.name}</span></div>
                  </div>
                  <div className="flex gap-1">
                    {["15M", "1H", "4H", "1D"].map(p => <button key={p} onClick={() => setPeriod(p)} className={`rounded-md px-2.5 py-1.5 text-[10px] ${period === p ? "bg-[#d7b76f1c] text-[#edc879]" : "text-[#7d8792] hover:text-white"}`}>{p}</button>)}
                  </div>
                </div>
                <div className="flex items-center gap-4 px-5 pt-4">
                  <div><div className="text-2xl font-semibold tracking-tight">{markets.find(m => m.symbol === symbol)?.price}</div><div className="mt-1 text-[11px] text-[#65c6a0]">{markets.find(m => m.symbol === symbol)?.change} <span className="text-[#727b86]">· demo quote</span></div></div>
                </div>
                <div className="apx-grid relative mx-4 mt-3 h-[245px] overflow-hidden rounded-lg md:h-[300px]">
                  <svg viewBox="0 0 700 270" preserveAspectRatio="none" className="h-full w-full">
                    <defs><linearGradient id="apxArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#d7b76f" stopOpacity=".20"/><stop offset="100%" stopColor="#d7b76f" stopOpacity="0"/></linearGradient></defs>
                    {[50,100,150,200,250].map(y => <line key={y} x1="0" y1={y} x2="700" y2={y} stroke="#ffffff0a" strokeDasharray="3 5" />)}
                    <path d={"M " + bars.map((b,i) => `${i * 14.5},${245 - b * 1.65}`).join(" L ") + " L 680,270 L 0,270 Z"} fill="url(#apxArea)" />
                    <path d={"M " + bars.map((b,i) => `${i * 14.5},${245 - b * 1.65}`).join(" L ")} fill="none" stroke="#e5c477" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
                    <path d={"M " + bars.slice(0,30).map((b,i) => `${i * 14.5},${245 - b * 1.65 + 12}`).join(" L ")} fill="none" stroke="#75bba6" strokeWidth="1" opacity=".3" vectorEffect="non-scaling-stroke"/>
                    <line x1="0" y1="66" x2="700" y2="66" stroke="#d7b76f" strokeDasharray="5 5" opacity=".55"/>
                    <circle cx="680" cy="26" r="4" fill="#edc879" stroke="#080a0d" strokeWidth="2"/>
                  </svg>
                  <div className="absolute right-2 top-3 rounded border border-[#d7b76f50] bg-[#181a1d] px-2 py-1 text-[10px] text-[#edc879]">{markets.find(m => m.symbol === symbol)?.price}</div>
                  <div className="absolute bottom-2 left-3 right-3 flex justify-between text-[9px] text-[#737b87]"><span>09:00</span><span>11:00</span><span>13:00</span><span>15:00</span><span>17:00</span></div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-[10px] text-[#79828d]">
                  <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#edc879]"/> Price movement <span className="ml-3 h-2 w-2 rounded-full bg-[#75bba6]"/> Trend reference</div>
                  <span>Illustrative data · not live prices</span>
                </div>
              </section>

              <section className="apx-panel">
                <div className="flex items-center justify-between border-b border-[#252b33] px-5 py-4"><div><div className="apx-label mb-1.5">YOUR MARKETS</div><h2 className="text-sm font-semibold">Watchlist</h2></div><button className="text-lg text-[#d7b76f]">＋</button></div>
                <div className="px-3 py-2">
                  {markets.map(m => (
                    <button key={m.symbol} onClick={() => setSymbol(m.symbol)} className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-3.5 text-left transition hover:bg-white/[.035] ${symbol === m.symbol ? "bg-[#d7b76f0b]" : ""}`}>
                      <div className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-semibold ${symbol === m.symbol ? "border-[#d7b76f55] bg-[#d7b76f12] text-[#edc879]" : "border-[#303640] bg-[#171b21] text-[#a4acb6]"}`}>{m.icon}</div>
                      <div className="min-w-0 flex-1"><div className="text-xs font-semibold">{m.symbol}</div><div className="mt-1 truncate text-[10px] text-[#737b87]">{m.name}</div></div>
                      <div className="text-right"><div className="text-xs font-medium">{m.price}</div><div className={`mt-1 text-[10px] ${m.up ? "text-[#68c8a2]" : "text-[#e58d8d]"}`}>{m.change}</div></div>
                    </button>
                  ))}
                </div>
                <div className="mx-5 mt-2 border-t border-[#252b33] pt-4">
                  <div className="apx-label mb-3">MARKET SENTIMENT</div>
                  <div className="flex items-center justify-between text-[11px]"><span className="text-[#858d99]">Bullish</span><span className="text-[#68c8a2]">64%</span></div>
                  <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-[#292f37]"><div className="w-[64%] rounded-full bg-[#68c8a2]"/><div className="w-[36%] bg-[#c77878]"/></div>
                  <div className="mb-5 mt-2 flex justify-between text-[9px] text-[#737b87]"><span>Buy pressure</span><span>Sell pressure</span></div>
                </div>
              </section>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
              <section className="apx-panel p-5">
                <div className="mb-4 flex items-center justify-between"><div><div className="apx-label mb-1.5">RECENT ACTIVITY</div><h2 className="text-sm font-semibold">Trading journal</h2></div><button onClick={() => setActive("Journal")} className="text-[10px] text-[#d7b76f]">View journal ↗</button></div>
                <div className="space-y-4">
                  {[{s:"XAUUSD",d:"Buy",r:"+2.4R",t:"Today · 09:42"},{s:"EURUSD",d:"Sell",r:"+1.2R",t:"Yesterday · 14:16"},{s:"NAS100",d:"Buy",r:"−0.8R",t:"Yesterday · 11:03"}].map(t => <div key={t.s} className="flex items-center gap-3 border-b border-[#ffffff08] pb-3 last:border-0 last:pb-0"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1a2026] text-[10px] text-[#d7b76f]">↗</div><div className="flex-1"><div className="text-xs font-medium">{t.s} <span className="ml-1 text-[10px] text-[#818a96]">{t.d}</span></div><div className="mt-1 text-[10px] text-[#737b87]">{t.t}</div></div><div className={`text-xs font-semibold ${t.r.startsWith("+") ? "text-[#68c8a2]" : "text-[#e58d8d]"}`}>{t.r}</div></div>)}
                </div>
              </section>

              <section className="apx-panel flex min-h-[250px] flex-col">
                <div className="flex items-center justify-between border-b border-[#252b33] px-5 py-4"><div><div className="apx-label mb-1.5">APEX INTELLIGENCE</div><h2 className="text-sm font-semibold">AI trading copilot</h2></div><span className="rounded-md border border-[#d7b76f35] bg-[#d7b76f0c] px-2 py-1 text-[9px] text-[#d7b76f]">DEMO</span></div>
                <div className="apx-scroll flex-1 space-y-3 overflow-y-auto px-5 py-4">
                  {messages.map((m,i) => <div key={i} className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : ""}`}>{m.role === "ai" && <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#d7b76f40] bg-[#d7b76f10] text-xs text-[#edc879]">✳</div>}<div className={`max-w-[90%] rounded-xl px-3 py-2.5 text-[11px] leading-5 ${m.role === "ai" ? "border border-[#2a3038] bg-[#171b21] text-[#aeb5bf]" : "bg-[#29251b] text-[#f0dba7]"}`}>{m.text}</div></div>)}
                </div>
                <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="m-4 flex gap-2 rounded-lg border border-[#2a3038] bg-[#0a0d11] p-2">
                  <input value={message} onChange={e => setMessage(e.target.value)} placeholder="Ask about a setup, risk or market..." className="apx-input min-w-0 flex-1 border-0 bg-transparent px-2 text-[11px]" />
                  <button type="submit" className="rounded-md bg-[#edc879] px-3 text-sm font-semibold text-[#17140d]">↑</button>
                </form>
              </section>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-2 py-6 text-[9px] tracking-wide text-[#626b77]">
              <span>APEX OS · TRADING INTELLIGENCE WORKSPACE</span><span>LOCAL DESIGN PREVIEW · SAMPLE DATA ONLY</span>
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
