import type { ComplaintPriority, ComplaintStatus, UserRole } from "@/generated/prisma/client";
import { ADMIN_COMPENSATION_APPROVAL_LIMIT, MAX_COMPLAINT_COMPENSATION } from "@/lib/constants/complaints";
import { AuthorizationError, ValidationError } from "@/lib/errors/AppError";

export class ComplaintPolicy {
  assertCompensationAmount(amount: number) {
    if (amount < 0) throw new ValidationError("Kompensasi tidak boleh bernilai negatif.");
    if (amount > MAX_COMPLAINT_COMPENSATION) {
      throw new ValidationError("Kompensasi melebihi batas aman yang dikonfigurasi.");
    }
  }

  canApproveCompensation(role: UserRole, amount: number) {
    this.assertCompensationAmount(amount);
    if (role === "OWNER") return true;
    return role === "ADMIN" && amount <= ADMIN_COMPENSATION_APPROVAL_LIMIT;
  }

  assertCanApproveCompensation(role: UserRole, amount: number) {
    if (!this.canApproveCompensation(role, amount)) {
      throw new AuthorizationError("Kompensasi di atas Rp100.000 harus disetujui OWNER.");
    }
  }

  assertCanHandlePriority(role: UserRole, priority: ComplaintPriority) {
    if (priority === "CRITICAL" && role !== "OWNER" && role !== "ADMIN") {
      throw new AuthorizationError("Komplain kritis hanya dapat ditangani OWNER atau ADMIN.");
    }
  }

  assertMutable(status: ComplaintStatus) {
    if (status === "RESOLVED" || status === "REJECTED" || status === "CANCELLED") {
      throw new ValidationError("Komplain dengan status akhir tidak dapat diubah.");
    }
  }
}
