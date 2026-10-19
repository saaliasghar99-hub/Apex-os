export default function Header() {
  return (
    <header className="flex justify-between items-center bg-zinc-900 border-b border-zinc-800 px-8 py-5 rounded-xl">

      <div>
        <h1 className="text-3xl font-bold text-yellow-400">
          ▲ APEX OS
        </h1>

        <p className="text-zinc-400">
          Professional Trading Terminal
        </p>
      </div>


      <div className="flex items-center gap-3">
        <span className="text-green-400 font-bold">
          🟢 MARKET LIVE
        </span>

        <button className="bg-yellow-400 text-black px-4 py-2 rounded-lg font-bold">
          Profile
        </button>
      </div>

    </header>
  );
}