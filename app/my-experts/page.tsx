
export default function MyExpertsPage() {
  return (
    <main className="min-h-screen bg-[#0b0f14] p-6 text-white">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold">اکسپرت من</h1>
        <p className="mt-2 text-gray-400">
          اکسپرت‌های معاملاتی را بررسی و دانلود کن.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              name: "APEX Gold Expert",
              description: "اکسپرت معاملاتی طلا",
              type: "رایگان",
            },
            {
              name: "APEX Pro Expert",
              description: "نسخه حرفه‌ای اکسپرت",
              type: "پولی",
            },
          ].map((expert) => (
            <div
              key={expert.name}
              className="rounded-2xl border border-white/10 bg-[#111820] p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="text-lg font-semibold">
                  {expert.name}
                </span>
                <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-sm text-yellow-400">
                  {expert.type}
                </span>
              </div>

              <p className="mb-6 text-sm text-gray-400">
                {expert.description}
              </p>

              <button
                disabled
                className="w-full cursor-not-allowed rounded-xl bg-white/10 px-4 py-3 text-gray-400"
              >
                به‌زودی
              </button>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
