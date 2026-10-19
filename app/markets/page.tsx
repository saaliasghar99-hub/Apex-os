"use client";

export default function MarketsPage() {

  const markets = [

    {
  symbol: "XAUUSD",
  name: "Gold",
},

    {
  symbol: "BTCUSD",
  name: "Bitcoin",
},

    

    {
      symbol: "US30",
      name: "Dow Jones",
      
    },

    {
      symbol: "EURUSD",
      name: "Euro",
      
    },

    {
      symbol: "GBPUSD",
      name: "Pound",
      
    },

  ];

  return (

    <main className="min-h-screen bg-black text-white p-8">

      <h1 className="text-4xl font-bold text-yellow-400 mb-8">

        📊 Markets

      </h1>

      <div className="space-y-4">

        {markets.map((item) => (

          <div
            key={item.symbol}
            onClick={() => window.location.href = `/markets/${item.symbol}`}
            className="bg-zinc-900 rounded-2xl p-6 flex justify-between items-center hover:bg-zinc-800 transition cursor-pointer"
          >

            <div>

              <h2 className="text-xl font-bold">

                {item.symbol}

              </h2>

              <p className="text-zinc-500">

                {item.name}

              </p>

            </div>

            <div>

              <h2 className="text-2xl font-bold">

                

              </h2>

            </div>

            <div
              
            >

              

            </div>

          </div>

        ))}

      </div>

    </main>

  );

}