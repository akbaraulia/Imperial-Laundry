import { ChevronLeft, ChevronRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

function pageHref(basePath: string, query: Record<string, string>, page: number) {
  const params = new URLSearchParams(query);
  params.set("page", String(page));
  return `${basePath}?${params.toString()}`;
}

export function Pagination({
  basePath,
  query,
  page,
  totalPages,
}: {
  basePath: string;
  query: Record<string, string>;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
      <span>
        Halaman {page} dari {totalPages}
      </span>
      <div className="flex gap-2">
        <ButtonLink href={pageHref(basePath, query, Math.max(1, page - 1))} variant="secondary" className={page <= 1 ? "pointer-events-none opacity-50" : ""}>
          <ChevronLeft size={16} /> Sebelumnya
        </ButtonLink>
        <ButtonLink href={pageHref(basePath, query, Math.min(totalPages, page + 1))} variant="secondary" className={page >= totalPages ? "pointer-events-none opacity-50" : ""}>
          Berikutnya <ChevronRight size={16} />
        </ButtonLink>
      </div>
    </div>
  );
}
