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
import { APP_NAME } from "@/lib/constants";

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
  dashboard: "text-blue-400",
  orders: "text-indigo-400",
  customers: "text-emerald-400",
  services: "text-amber-400",
  business: "text-orange-400",
  users: "text-violet-400",
  audit: "text-slate-400",
  complaints: "text-rose-400",
  reports: "text-teal-400",
  notifications: "text-yellow-400",
};

export function Sidebar({ items }: { items: NavigationItem[] }) {
  const pathname = usePathname();

  return (
    <aside className="sidebar-dots hidden w-64 shrink-0 flex-col bg-[var(--sidebar-bg)] lg:flex">
      {/* Logo area */}
      <div className="flex h-16 items-center gap-3 border-b border-white/[0.07] px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] to-blue-500 text-sm font-bold text-white shadow-lg shadow-blue-900/40">
          IL
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C4A052]">LMS</p>
          <p className="text-sm font-semibold text-white">{APP_NAME}</p>
        </div>
        {/* Active indicator */}
        <div className="ml-auto flex items-center gap-1">
          <span className="animate-pulse-dot inline-block h-2 w-2 rounded-full bg-emerald-400" />
        </div>
      </div>

      {/* Nav section label */}
      <div className="px-5 pt-5 pb-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Menu</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        <div className="grid gap-0.5">
          {items.map((item) => {
            const Icon = icons[item.iconKey];
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const iconColor = iconColors[item.iconKey] ?? "text-slate-400";

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-white/10 text-white shadow-sm"
                    : "text-slate-400 hover:bg-white/[0.07] hover:text-white"
                }`}
              >
                {/* Active left bar */}
                {active && (
                  <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-gradient-to-b from-[#1D4ED8] to-blue-400" />
                )}

                <Icon
                  size={18}
                  className={`shrink-0 transition-colors ${active ? "text-blue-400" : iconColor} group-hover:scale-110`}
                  aria-hidden
                />
                <span>{item.label}</span>

                {/* Active dot */}
                {active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-400" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom gradient fade */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="px-5 py-4">
        <p className="text-[10px] text-slate-600">Imperial Laundry &copy; {new Date().getFullYear()}</p>
      </div>
    </aside>
  );
}
