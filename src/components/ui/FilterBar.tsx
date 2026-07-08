import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function FilterBar({
  children,
  searchName = "q",
  searchPlaceholder = "Cari data",
}: {
  children?: React.ReactNode;
  searchName?: string;
  searchPlaceholder?: string;
}) {
  return (
    <form className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-end">
      <label className="grid flex-1 gap-1.5 text-sm font-medium text-slate-700">
        <span>Pencarian</span>
        <Input name={searchName} placeholder={searchPlaceholder} />
      </label>
      {children}
      <Button type="submit" variant="secondary">
        <Search size={16} /> Terapkan
      </Button>
    </form>
  );
}
