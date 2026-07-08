"use client";

import Link from "next/link";
import { BarChart3, Bell, ClipboardList, Gauge, History, MessageSquareWarning, Settings, Shirt, Store, Users } from "lucide-react";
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

export function Sidebar({ items }: { items: NavigationItem[] }) {
  const pathname = usePathname();
  return (
    <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white lg:block">
      <div className="flex h-16 items-center border-b border-slate-200 px-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">LMS</p>
          <p className="text-sm font-semibold text-slate-950">{APP_NAME}</p>
        </div>
      </div>
      <nav className="grid gap-1 px-3 py-4">
        {items.map((item) => {
          const Icon = icons[item.iconKey];
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition ${
                active ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
              }`}
            >
              <Icon size={18} aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
