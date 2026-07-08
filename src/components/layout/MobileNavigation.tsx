"use client";

import Link from "next/link";
import { BarChart3, Bell, ClipboardList, Gauge, History, MessageSquareWarning, Settings, Shirt, Store, Users } from "lucide-react";
import { usePathname } from "next/navigation";
import type { NavigationItem } from "@/components/layout/navigation";

const icons = {
  dashboard: Gauge,
  orders: ClipboardList,
  customers: Users,
  services: Shirt,
  business: Store,
  users: Settings,
  audit: History,
  complaints: MessageSquareWarning,
  reports: BarChart3,
  notifications: Bell,
};

export function MobileNavigation({ items }: { items: NavigationItem[] }) {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-slate-200 bg-white lg:hidden">
      {items.slice(0, 6).map((item) => {
        const Icon = icons[item.iconKey];
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium ${
              active ? "text-blue-700" : "text-slate-500"
            }`}
          >
            <Icon size={18} aria-hidden />
            <span className="max-w-24 truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
