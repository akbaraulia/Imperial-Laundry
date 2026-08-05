import { CheckCircle2, Sparkles } from "lucide-react";
import { brandConfig } from "@/config/brand";

/* ── Floating doodle elements ───────────────────────────────── */
function FloatingShirt({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      className={`doodle-svg ${className}`}
      style={style}
      viewBox="0 0 60 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M10 10 L20 5 C22 12 38 12 40 5 L50 10 L54 22 L44 20 L44 54 L16 54 L16 20 L6 22 Z"
        stroke="rgba(196,160,82,0.5)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="rgba(196,160,82,0.05)"
      />
    </svg>
  );
}

function FloatingBubble({ className }: { className?: string }) {
  return (
    <svg
      className={`doodle-svg ${className}`}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle cx="20" cy="20" r="16" stroke="rgba(29,78,216,0.4)" strokeWidth="1.5" strokeDasharray="4 3" />
      <circle cx="20" cy="20" r="8" fill="rgba(29,78,216,0.08)" />
    </svg>
  );
}

export function FeatureSpotlight({
  businessName,
  locale = "id",
}: {
  businessName: string;
  locale?: "id" | "en";
}) {
  const isEn = locale === "en";

  const points = isEn
    ? [
        "Organized customer data records",
        "Clearly defined service types and rates",
        "Transparent turnaround time estimates",
        "Verified and logged payment tracking",
        "Structured, monitored operational workflow",
      ]
    : [
        "Data pelanggan tercatat dengan rapi",
        "Jenis layanan terdefinisi dengan jelas",
        "Estimasi pengerjaan transparan",
        "Pembayaran tercatat dan terverifikasi",
        "Proses kerja terstruktur dan terpantau",
      ];

  return (
    <section className="relative overflow-hidden bg-[#F8F6F0] px-4 py-24 sm:px-6 lg:px-8">
      {/* Background blob */}
      <div
        className="pointer-events-none absolute left-0 top-0 h-96 w-96 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(29,78,216,0.4), transparent)" }}
        aria-hidden
      />

      {/* Floating doodles */}
      <FloatingShirt className="absolute left-8 top-12 h-16 w-16 animate-float opacity-40" />
      <FloatingBubble className="absolute right-12 top-16 h-12 w-12 animate-float-slow opacity-50" />
      <FloatingShirt className="absolute bottom-12 right-8 h-10 w-10 animate-float opacity-30" style={{ animationDelay: "2s" } as React.CSSProperties} />

      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1fr_1fr]">
        {/* Left copy */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C4A052]">
            {isEn ? "MODERN OPERATIONS" : "OPERASIONAL MODERN"}
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B1736] sm:text-4xl">
            {isEn ? "Every Order Handled with " : "Setiap Pesanan Ditangani dengan "}
            <span className="gradient-text">{isEn ? "Clear Standards." : "Standar yang Jelas."}</span>
          </h2>
          <p className="mt-5 text-base leading-8 text-slate-600">
            {isEn
              ? `${businessName} combines quality laundry care with disciplined operations so every order detail is effortlessly controlled.`
              : `${businessName} menggabungkan layanan laundry yang rapi dengan proses operasional yang disiplin, sehingga setiap detail pesanan lebih mudah dikontrol.`}
          </p>
          <div className="mt-8 grid gap-3">
            {points.map((point, i) => (
              <div
                key={point}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <CheckCircle2 size={18} className="shrink-0 text-[#1D4ED8]" aria-hidden />
                <span className="text-sm font-medium text-slate-700">{point}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right — animated invoice mock */}
        <div className="relative">
          {/* Glow */}
          <div
            className="absolute -inset-6 rounded-3xl opacity-20 blur-2xl"
            style={{ background: "radial-gradient(ellipse, rgba(29,78,216,0.6), transparent)" }}
            aria-hidden
          />

          <div className="glass-light relative animate-float-slow rounded-2xl p-4 shadow-2xl shadow-slate-300/40">
            <div className="rounded-xl bg-white p-6 text-[#0B1736]">
              {/* Invoice header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Invoice Summary</p>
                  <p className="mt-1 text-lg font-bold tracking-tight">LDY-20260708-0001</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1D4ED8] ring-1 ring-blue-100">
                  <span className="animate-pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-[#1D4ED8]" />
                  {isEn ? "In Process" : "Diproses"}
                </span>
              </div>

              {/* Details */}
              <div className="mt-5 grid gap-2.5">
                {[
                  { label: isEn ? "Service" : "Layanan", value: isEn ? "Wash & Iron Regular" : "Cuci Setrika Regular", color: "text-slate-900" },
                  { label: isEn ? "Estimate" : "Estimasi", value: isEn ? "48 hours" : "48 jam", color: "text-slate-900" },
                  { label: "Status", value: isEn ? "Processing" : "Sedang Diproses", color: "text-blue-600" },
                  { label: isEn ? "Payment" : "Pembayaran", value: isEn ? "Paid ✓" : "Lunas ✓", color: "text-emerald-600" },
                ].map(({ label, value, color }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm"
                  >
                    <span className="text-slate-500">{label}</span>
                    <span className={`font-semibold ${color}`}>{value}</span>
                  </div>
                ))}
              </div>

              {/* Shimmer progress bar */}
              <div className="mt-5">
                <div className="mb-2 flex justify-between text-xs">
                  <span className="font-medium text-slate-500">Progress</span>
                  <span className="font-semibold text-[#1D4ED8]">65%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="shimmer h-2 w-[65%] rounded-full bg-gradient-to-r from-[#1D4ED8] to-indigo-400"
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <Sparkles size={13} className="text-[#C4A052]" aria-hidden />
                {brandConfig.productName}
              </div>
            </div>
          </div>

          {/* Floating sparkle badge */}
          <div className="absolute -right-3 -top-3 flex items-center gap-1.5 rounded-2xl border border-[#C4A052]/30 bg-white px-3 py-2 shadow-lg">
            <Sparkles size={13} className="text-[#C4A052]" fill="#C4A052" aria-hidden />
            <span className="text-xs font-semibold text-[#0B1736]">{isEn ? "Structured" : "Terstruktur"}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
