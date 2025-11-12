import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authService } from "@/modules/auth/service";
import type { AuthSession } from "@/modules/auth/types";

export async function requireAuth(): Promise<AuthSession> {
  const headersList = await headers();
  const session = await authService.getSession({ headers: headersList });

  if (!session) {
    redirect("/sign-in");
  }

  return session;
}
