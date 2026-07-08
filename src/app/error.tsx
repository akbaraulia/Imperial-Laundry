"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md rounded-lg border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-lg font-semibold text-slate-950">Terjadi kesalahan</h1>
        <p className="mt-2 text-sm text-slate-500">Halaman gagal dimuat. Silakan coba ulang.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-4 inline-flex h-10 items-center rounded-md bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700"
        >
          Coba lagi
        </button>
      </div>
    </main>
  );
}
