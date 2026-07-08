import { NextResponse, type NextRequest } from "next/server";
import { hasPermission, PERMISSIONS } from "@/lib/auth/permissions";
import { getCurrentUser } from "@/lib/auth/current-user";
import { ReportService } from "@/services/ReportService";

export async function GET(request: NextRequest, { params }: { params: Promise<{ type: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ message: "Sesi tidak valid." }, { status: 401 });
  if (!hasPermission(user, PERMISSIONS.EXPORT_REPORTS)) {
    return NextResponse.json({ message: "Anda tidak memiliki izin ekspor laporan." }, { status: 403 });
  }

  const { type } = await params;
  const filters = Object.fromEntries(request.nextUrl.searchParams.entries());
  const result = await new ReportService().exportCsv(type, filters, user.id);
  return new NextResponse(result.csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${result.fileName}"`,
    },
  });
}
