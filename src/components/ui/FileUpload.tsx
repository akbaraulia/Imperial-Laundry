import { Input } from "@/components/ui/Input";

export function FileUpload({ name, label }: { name: string; label: string }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium text-slate-700">
      <span>{label}</span>
      <Input name={name} type="file" accept="image/jpeg,image/png,image/webp" />
      <span className="text-xs font-normal text-slate-500">JPG, PNG, atau WebP. Maksimal mengikuti konfigurasi aplikasi.</span>
    </label>
  );
}
