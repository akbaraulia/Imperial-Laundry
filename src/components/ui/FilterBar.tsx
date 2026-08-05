import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Locale } from "@/lib/i18n";

export function FilterBar({
  children,
  searchName = "q",
  searchPlaceholder,
  locale = "id",
}: {
  children?: React.ReactNode;
  searchName?: string;
  searchPlaceholder?: string;
  locale?: Locale;
}) {
  const isEn = locale === "en";
  const defaultPlaceholder = isEn ? "Search data" : "Cari data";

  return (
    <form className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-end">
      <label className="grid flex-1 gap-1.5 text-sm font-medium text-slate-700">
        <span>{isEn ? "Search" : "Pencarian"}</span>
        <Input name={searchName} placeholder={searchPlaceholder ?? defaultPlaceholder} />
      </label>
      {children}
      <Button type="submit" variant="secondary">
        <Search size={16} /> {isEn ? "Apply" : "Terapkan"}
      </Button>
    </form>
  );
}
