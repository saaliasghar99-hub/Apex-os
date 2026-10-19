interface MarketCardProps {
  name: string;
  price: string;
  change: string;
  icon: string;
  positive?: boolean;
}

export default function MarketCard({
  name,
  price,
  change,
  icon,
  positive = true,
}: MarketCardProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">

      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-yellow-400">
          {icon} {name}
        </h3>

        <span className={positive ? "text-green-400" : "text-red-400"}>
          {change}
        </span>
      </div>

      <p className="text-4xl font-bold mt-5">
        {price}
      </p>

      <p className="text-zinc-500 mt-2">
        Live Market Price
      </p>

    </div>
  );
}