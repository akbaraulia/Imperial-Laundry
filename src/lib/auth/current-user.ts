import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionCookie, hashSessionToken } from "@/lib/auth/session";

export const getCurrentUser = cache(async () => {
  const token = await getSessionCookie();
  if (!token) return null;

  await prisma.session.deleteMany({
    where: { expiresAt: { lt: new Date() } },
  });

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: { user: true },
  });

  if (!session || session.expiresAt <= new Date()) {
    return null;
  }

  if (session.user.status !== "ACTIVE") {
    await prisma.session.deleteMany({ where: { userId: session.userId } });
    return null;
  }

  return session.user;
});

export async function requireCurrentUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
