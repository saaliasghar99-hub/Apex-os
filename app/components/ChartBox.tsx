export default function ChartBox() {
  return (
    <div className="bg-zinc-900 rounded-xl p-6 mt-8 h-[500px]">
      <iframe
        src="https://s.tradingview.com/widgetembed/?symbol=OANDA:XAUUSD&interval=15&theme=dark&style=1&locale=en"
        width="100%"
        height="100%"
        frameBorder="0"
      />
    </div>
  );
}