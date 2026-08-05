/* ── SVG connector arrow ────────────────────────────────────── */
import { Fragment } from "react";

function ConnectorArrow() {
  return (
    <svg
      className="doodle-svg hidden shrink-0 lg:block"
      width="32"
      height="24"
      viewBox="0 0 32 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M0 12 H24 M18 6 L26 12 L18 18"
        stroke="url(#arrowGrad)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="arrowGrad" x1="0" y1="0" x2="32" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1D4ED8" />
          <stop offset="1" stopColor="#C4A052" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function ProcessSection({ locale = "id" }: { locale?: "id" | "en" }) {
  const isEn = locale === "en";

  const steps = [
    {
      number: "01",
      title: isEn ? "Choose Service" : "Pilih Layanan",
      description: isEn
        ? "Select regular, express, kilogram, or piece-based service according to your needs."
        : "Tentukan layanan regular, express, kilogram, atau satuan sesuai kebutuhan.",
      color: "from-blue-600 to-indigo-700",
      bg: "bg-blue-50",
      border: "border-blue-200",
      topBar: "bg-gradient-to-r from-blue-600 to-indigo-500",
    },
    {
      number: "02",
      title: isEn ? "Drop Off Garments" : "Serahkan Cucian",
      description: isEn
        ? "Garments are received and logged to keep order details organized and verified."
        : "Cucian diterima dan dicatat agar detail pesanan tetap rapi dan terverifikasi.",
      color: "from-[#C4A052] to-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-200",
      topBar: "bg-gradient-to-r from-[#C4A052] to-amber-500",
    },
    {
      number: "03",
      title: isEn ? "Washing & Processing" : "Cucian Diproses",
      description: isEn
        ? "Our team processes your laundry based on service type and turnaround schedule."
        : "Tim memproses cucian berdasarkan jenis layanan dan estimasi pengerjaan.",
      color: "from-emerald-600 to-teal-700",
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      topBar: "bg-gradient-to-r from-emerald-600 to-teal-500",
    },
    {
      number: "04",
      title: isEn ? "Clean & Fresh Pickup" : "Ambil Bersih dan Rapi",
      description: isEn
        ? "Your order is ready for pickup once processing is completed and payment is logged."
        : "Pesanan siap diambil setelah proses selesai dan pembayaran tercatat.",
      color: "from-violet-600 to-purple-700",
      bg: "bg-violet-50",
      border: "border-violet-200",
      topBar: "bg-gradient-to-r from-violet-600 to-purple-500",
    },
  ];

  return (
    <section id="process" className="relative overflow-hidden bg-white px-4 py-24 sm:px-6 lg:px-8">
      {/* Background decoration */}
      <div
        className="pointer-events-none absolute left-0 top-0 h-72 w-72 rounded-full opacity-10 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(196,160,82,0.6), transparent)" }}
        aria-hidden
      />

      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C4A052]">
            {isEn ? "HOW IT WORKS" : "CARA KERJA"}
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B1736] sm:text-4xl">
            {isEn ? "Simple & Structured " : "Proses yang "}
            <span className="gradient-text">{isEn ? "Workflow" : "Simpel & Terstruktur"}</span>
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-500">
            {isEn
              ? "Four simple steps from drop-off to picking up fresh, neatly folded laundry."
              : "Empat langkah mudah dari serah terima hingga pengambilan cucian yang bersih dan rapi."}
          </p>
        </div>

        <div className="mt-14 flex flex-col items-stretch gap-4 lg:flex-row lg:items-start">
          {steps.map((step, idx) => (
            <Fragment key={step.number}>
              <article
                className="group relative flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-xl hover:shadow-slate-200/60"
              >
                {/* Top gradient bar */}
                <div className={`h-1.5 w-full ${step.topBar}`} />

                <div className="p-6">
                  {/* Number bubble */}
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${step.color} text-lg font-extrabold text-white shadow-lg`}
                  >
                    {step.number}
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#0B1736] group-hover:text-[#1D4ED8] transition-colors">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{step.description}</p>
                </div>
              </article>
              {idx < steps.length - 1 ? (
                <div className="flex items-center justify-center lg:pt-10">
                  <ConnectorArrow />
                </div>
              ) : null}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
