import { z } from "zod";
import { NotificationType } from "@/generated/prisma/client";

export const notificationFilterSchema = z.object({
  page: z.coerce.number().int().positive().catch(1),
  unreadOnly: z.enum(["true", "false"]).optional(),
  type: z.enum(NotificationType).optional(),
});
