import "server-only";

import type { AuditAction } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type AuditLogInput = {
  userId?: number | null;
  action: AuditAction;
  entityType: string;
  entityId?: string | number | null;
  description: string;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
};

const sensitiveKeys = new Set(["password", "passwordConfirmation", "passwordHash", "token", "session"]);

function sanitizeMetadata(value: Record<string, unknown> | null | undefined) {
  if (!value) return null;
  const safe: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    if (!sensitiveKeys.has(key)) {
      safe[key] = item;
    }
  }
  return JSON.stringify(safe);
}

export class AuditLogService {
  async log(input: AuditLogInput) {
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId == null ? null : String(input.entityId),
        description: input.description,
        metadata: sanitizeMetadata(input.metadata),
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
      },
    });
  }
}
