"use client";

import Link from "next/link";
import {
  BarChart3,
  Bell,
  ClipboardList,
  Gauge,
  History,
  MessageSquareWarning,
  Settings,
  Shirt,
  Store,
  Users,
} from "lucide-react";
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

const iconColors: Record<string, string> = {
  dashboard: "text-blue-500",
  orders: "text-indigo-500",
  customers: "text-emerald-500",
  services: "text-amber-500",
  business: "text-orange-500",
  users: "text-violet-500",
  audit: "text-slate-500",
  complaints: "text-rose-500",
  reports: "text-teal-500",
  notifications: "text-yellow-500",
};

export function MobileNavigation({ items }: { items: NavigationItem[] }) {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 shadow-xl shadow-black/5 backdrop-blur-xl lg:hidden">
      <div className="grid" style={{ gridTemplateColumns: `repeat(${Math.min(items.slice(0, 6).length, 6)}, 1fr)` }}>
        {items.slice(0, 6).map((item) => {
          const Icon = icons[item.iconKey];
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const iconColor = iconColors[item.iconKey] ?? "text-slate-500";

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-semibold transition-all ${
                active ? "text-[#1D4ED8]" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              {/* Icon with active bg bubble */}
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
                  active
                    ? "bg-blue-50 shadow-sm shadow-blue-100"
                    : "bg-transparent"
                }`}
              >
                <Icon
                  size={18}
                  className={active ? "text-[#1D4ED8]" : iconColor}
                  aria-hidden
                />
              </span>
              <span className="max-w-16 truncate">{item.label}</span>
              {/* Active indicator dot */}
              {active && (
                <span className="h-1 w-1 rounded-full bg-[#1D4ED8]" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
