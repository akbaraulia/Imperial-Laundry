import { BadgeCheck, Banknote, Clock, Layers, ReceiptText, TimerReset } from "lucide-react";

const benefits = [
  { icon: Banknote, title: "Harga Transparan", body: "Tarif layanan jelas sejak awal sehingga pelanggan tahu estimasi biaya." },
  { icon: TimerReset, title: "Regular dan Express", body: "Pilihan layanan fleksibel untuk kebutuhan harian maupun yang lebih mendesak." },
  { icon: Layers, title: "Sesuai Jenis Layanan", body: "Pakaian kiloan dan item khusus ditangani dengan pendekatan berbeda." },
  { icon: ReceiptText, title: "Dokumentasi Pesanan Rapi", body: "Detail pesanan, layanan, dan pembayaran tercatat secara konsisten." },
  { icon: BadgeCheck, title: "Pembayaran Fleksibel", body: "Mendukung tunai, transfer bank, dan e-wallet sesuai kebutuhan pelanggan." },
  { icon: Clock, title: "Estimasi Waktu Jelas", body: "Estimasi selesai membantu pelanggan merencanakan pengambilan cucian." },
];

export function BenefitsSection() {
  return (
    <section id="benefits" className="bg-[#F8F6F0] px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C4A052]">Keunggulan</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#0B1736] sm:text-4xl">Kenapa Imperial Laundry?</h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <article key={benefit.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-[#1D4ED8]"><Icon size={21} aria-hidden /></span>
                <h3 className="mt-5 text-lg font-bold text-[#0B1736]">{benefit.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{benefit.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
