import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { forbidden, unauthorized } from "@/lib/api";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  role: "USER" | "ADMIN";
};

export async function getSessionUser(): Promise<SessionUser | null> {
  await connection(); // lecture de session = rendu à la requête
  const session = await auth();
  if (!session?.user?.id) return null;
  return session.user as SessionUser;
}

/** Pour les Route Handlers : lève une erreur 401 si non connecté. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw unauthorized();
  return user;
}

/** Pour les Route Handlers : 401 si non connecté, 403 si pas admin. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw forbidden();
  return user;
}

/** Pour les pages admin : redirige si non connecté / non admin (chaque page se protège elle-même). */
export async function requireAdminPage(callbackUrl = "/admin"): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/connexion?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  if (user.role !== "ADMIN") redirect("/compte");
  return user;
}
