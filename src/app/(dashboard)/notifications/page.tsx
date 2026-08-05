import Link from "next/link";
import { NotificationType, type Prisma } from "@/generated/prisma/client";
import { markAllNotificationsReadAction, markNotificationReadAction } from "@/app/actions/notification-actions";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterBar } from "@/components/ui/FilterBar";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table, Td, Th } from "@/components/ui/Table";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { formatDateTime } from "@/lib/formatters";
import { getDictionary, type Locale } from "@/lib/i18n";
import { notificationTypeLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";
import { NotificationService } from "@/services/NotificationService";

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_NOTIFICATIONS);
  await new NotificationService().dispatchOverdueOrderNotifications();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || "1"));
  const unreadOnly = params.unreadOnly === "true";
  const type = params.type as NotificationType | undefined;

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  const where: Prisma.NotificationWhereInput = {
    userId: user.id,
    ...(unreadOnly ? { isRead: false } : {}),
    ...(type ? { type } : {}),
  };
  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * DEFAULT_PAGE_SIZE, take: DEFAULT_PAGE_SIZE }),
    prisma.notification.count({ where }),
  ]);
  const service = new NotificationService();

  return (
    <div className="grid gap-6">
      <PageHeader
        title={dict.nav.notifications}
        description={isEn ? "Internal notification center for operational alerts." : "Pusat notifikasi internal untuk aktivitas operasional."}
        actions={
          <form action={markAllNotificationsReadAction}>
            <Button type="submit" variant="secondary">
              {isEn ? "Mark All as Read" : "Tandai Semua Dibaca"}
            </Button>
          </form>
        }
      />
      <FilterBar searchPlaceholder={isEn ? "Not used" : "Tidak digunakan"}>
        <input type="hidden" name="q" value="" />
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{dict.common.status}</span>
          <Select name="unreadOnly" defaultValue={String(unreadOnly)}>
            <option value="false">{isEn ? "All" : "Semua"}</option>
            <option value="true">{isEn ? "Unread" : "Belum dibaca"}</option>
          </Select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{isEn ? "Type" : "Tipe"}</span>
          <Select name="type" defaultValue={type ?? ""}>
            <option value="">{isEn ? "All" : "Semua"}</option>
            {Object.values(NotificationType).map((item) => (
              <option key={item} value={item}>
                {notificationTypeLabel(item, locale)}
              </option>
            ))}
          </Select>
        </label>
      </FilterBar>
      {notifications.length ? (
        <>
          <Table>
            <thead>
              <tr>
                <Th>{isEn ? "Type" : "Tipe"}</Th>
                <Th>{isEn ? "Title" : "Judul"}</Th>
                <Th>{isEn ? "Message" : "Pesan"}</Th>
                <Th>{dict.common.status}</Th>
                <Th>{dict.common.date}</Th>
                <Th>{dict.common.actions}</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {notifications.map((item) => (
                <tr key={item.id} className={item.isRead ? "" : "bg-blue-50/40"}>
                  <Td>{notificationTypeLabel(item.type, locale)}</Td>
                  <Td className="font-medium text-slate-950">{item.title}</Td>
                  <Td>{item.message}</Td>
                  <Td>{item.isRead ? (isEn ? "Read" : "Dibaca") : (isEn ? "Unread" : "Belum dibaca")}</Td>
                  <Td>{formatDateTime(item.createdAt, locale)}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-2">
                      <Link className="text-sm font-medium text-blue-700" href={service.getReferencePath(item.referenceType, item.referenceId)}>
                        {isEn ? "Open" : "Buka"}
                      </Link>
                      {!item.isRead ? (
                        <form action={markNotificationReadAction.bind(null, item.id)}>
                          <button className="text-sm font-medium text-blue-700" type="submit">
                            {isEn ? "Mark read" : "Tandai dibaca"}
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination basePath="/notifications" query={{ unreadOnly: String(unreadOnly), type: type ?? "" }} page={page} totalPages={Math.max(1, Math.ceil(total / DEFAULT_PAGE_SIZE))} />
        </>
      ) : (
        <EmptyState
          title={isEn ? "No notifications yet" : "Belum ada notifikasi"}
          description={isEn ? "Operational notifications will appear here when important activities occur." : "Notifikasi operasional akan muncul ketika ada aktivitas penting."}
        />
      )}
    </div>
  );
}
