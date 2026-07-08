const steps = [
  ["01", "Pilih Layanan", "Tentukan layanan regular, express, kilogram, atau satuan sesuai kebutuhan."],
  ["02", "Serahkan Cucian", "Cucian diterima dan dicatat agar detail pesanan tetap rapi."],
  ["03", "Cucian Diproses", "Tim memproses cucian berdasarkan jenis layanan dan estimasi pengerjaan."],
  ["04", "Ambil Bersih dan Rapi", "Pesanan siap diambil setelah proses selesai dan pembayaran tercatat."],
];

export function ProcessSection() {
  return (
    <section id="process" className="bg-white px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C4A052]">Cara Kerja</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#0B1736] sm:text-4xl">Cara Kerja yang Sederhana</h2>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-4">
          {steps.map(([number, title, description]) => (
            <article key={number} className="relative rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="text-sm font-bold text-[#C4A052]">{number}</div>
              <h3 className="mt-4 text-lg font-bold text-[#0B1736]">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
