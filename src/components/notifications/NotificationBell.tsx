"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import type { NotificationReferenceType, NotificationType } from "@/generated/prisma/client";
import { markNotificationReadAction } from "@/app/actions/notification-actions";
import { notificationTypeLabel } from "@/lib/labels";
import { formatDateTime } from "@/lib/formatters";

type LatestNotification = {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  referenceType: NotificationReferenceType | null;
  referenceId: number | null;
  isRead: boolean;
  createdAt: Date | string;
  href: string;
};

export function NotificationBell({ unreadCount, latest }: { unreadCount: number; latest: LatestNotification[] }) {
  return (
    <details className="relative">
      <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
        <Bell size={18} aria-label="Notifikasi" />
        {unreadCount > 0 ? <span className="absolute right-0 top-0 min-w-5 rounded-full bg-red-600 px-1 text-center text-xs font-semibold text-white">{unreadCount}</span> : null}
      </summary>
      <div className="absolute right-0 mt-2 w-80 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
        <div className="flex items-center justify-between px-2 py-1">
          <p className="text-sm font-semibold text-slate-950">Notifikasi</p>
          <Link href="/notifications" className="text-xs font-medium text-blue-700">Lihat semua</Link>
        </div>
        <div className="mt-1 grid gap-1">
          {latest.length === 0 ? <p className="px-2 py-4 text-sm text-slate-500">Belum ada notifikasi.</p> : null}
          {latest.map((item) => (
            <div key={item.id} className="rounded-md px-2 py-2 hover:bg-slate-50">
              <Link href={item.href} className="block">
                <p className="text-xs text-slate-500">{notificationTypeLabel(item.type)} {item.isRead ? "" : "(belum dibaca)"}</p>
                <p className="text-sm font-medium text-slate-950">{item.title}</p>
                <p className="line-clamp-2 text-xs text-slate-600">{item.message}</p>
                <p className="mt-1 text-xs text-slate-400">{formatDateTime(item.createdAt)}</p>
              </Link>
              {!item.isRead ? (
                <form action={markNotificationReadAction.bind(null, item.id)} className="mt-1">
                  <button className="text-xs font-medium text-blue-700" type="submit">Tandai dibaca</button>
                </form>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </details>
  );
}
