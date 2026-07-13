import { BadgeCheck, Banknote, Clock, Layers, ReceiptText, TimerReset } from "lucide-react";

const benefits = [
  {
    icon: Banknote,
    title: "Harga Transparan",
    body: "Tarif layanan jelas sejak awal sehingga pelanggan tahu estimasi biaya.",
    color: "from-emerald-500 to-teal-600",
    glow: "group-hover:shadow-emerald-200/60",
  },
  {
    icon: TimerReset,
    title: "Regular dan Express",
    body: "Pilihan layanan fleksibel untuk kebutuhan harian maupun yang lebih mendesak.",
    color: "from-blue-500 to-indigo-600",
    glow: "group-hover:shadow-blue-200/60",
  },
  {
    icon: Layers,
    title: "Sesuai Jenis Layanan",
    body: "Pakaian kiloan dan item khusus ditangani dengan pendekatan berbeda.",
    color: "from-violet-500 to-purple-600",
    glow: "group-hover:shadow-violet-200/60",
  },
  {
    icon: ReceiptText,
    title: "Dokumentasi Pesanan Rapi",
    body: "Detail pesanan, layanan, dan pembayaran tercatat secara konsisten.",
    color: "from-amber-500 to-orange-600",
    glow: "group-hover:shadow-amber-200/60",
  },
  {
    icon: BadgeCheck,
    title: "Pembayaran Fleksibel",
    body: "Mendukung tunai, transfer bank, dan e-wallet sesuai kebutuhan pelanggan.",
    color: "from-[#1D4ED8] to-blue-800",
    glow: "group-hover:shadow-blue-200/60",
  },
  {
    icon: Clock,
    title: "Estimasi Waktu Jelas",
    body: "Estimasi selesai membantu pelanggan merencanakan pengambilan cucian.",
    color: "from-rose-500 to-pink-600",
    glow: "group-hover:shadow-rose-200/60",
  },
];

export function BenefitsSection() {
  return (
    <section id="benefits" className="relative bg-[#0B1736] px-4 py-24 sm:px-6 lg:px-8">
      {/* Background orbs */}
      <div
        className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(196,160,82,0.5), transparent)" }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full opacity-15 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(29,78,216,0.6), transparent)" }}
        aria-hidden
      />

      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C4A052]">Keunggulan</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Kenapa{" "}
            <span className="gradient-text-gold">Imperial Laundry?</span>
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-400">
            Bukan sekadar cuci pakaian — kami menghadirkan pengalaman laundry yang terstruktur dan dapat diandalkan.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <article
                key={benefit.title}
                className={`group glass rounded-2xl p-6 transition hover:shadow-xl ${benefit.glow}`}
              >
                {/* Icon with gradient bg */}
                <span
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${benefit.color} text-white shadow-lg transition group-hover:scale-110 group-hover:rotate-3`}
                >
                  <Icon size={22} aria-hidden />
                </span>

                <h3 className="mt-5 text-lg font-bold text-white">{benefit.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-400">{benefit.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
