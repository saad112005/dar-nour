import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";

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


/** Pour les pages admin : redirige si non connecté / non admin (chaque page se protège elle-même). */
export async function requireAdminPage(callbackUrl = "/admin"): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/connexion?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  if (user.role !== "ADMIN") redirect("/compte");
  return user;
}
