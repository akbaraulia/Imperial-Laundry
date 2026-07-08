import { CheckCircle2 } from "lucide-react";

const points = [
  "Data pelanggan tercatat",
  "Jenis layanan terdefinisi",
  "Estimasi pengerjaan jelas",
  "Pembayaran tercatat",
  "Proses kerja terstruktur",
];

export function FeatureSpotlight() {
  return (
    <section className="bg-[#0B1736] px-4 py-20 text-white sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C4A052]">Operasional Modern</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Setiap Pesanan Ditangani dengan Standar yang Jelas.</h2>
          <p className="mt-5 text-base leading-8 text-slate-200">
            Imperial Laundry menggabungkan layanan laundry yang rapi dengan proses operasional yang disiplin, sehingga setiap detail pesanan lebih mudah dikontrol.
          </p>
          <div className="mt-7 grid gap-3">
            {points.map((point) => (
              <div key={point} className="flex items-center gap-3 text-sm text-slate-100">
                <CheckCircle2 size={18} className="text-emerald-300" aria-hidden />
                {point}
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
          <div className="rounded-xl bg-white p-5 text-[#0B1736] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Invoice Summary</p>
                <p className="mt-1 text-lg font-bold">LDY-20260708-0001</p>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1D4ED8]">Diproses</span>
            </div>
            <div className="mt-5 grid gap-3">
              {[
                ["Layanan", "Cuci Setrika Regular"],
                ["Estimasi", "48 jam"],
                ["Status", "Diterima"],
                ["Pembayaran", "Tercatat"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3 text-sm">
                  <span className="text-slate-500">{label}</span>
                  <span className="font-semibold text-slate-900">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
