import Link from "next/link";
import { getSessionUser } from "@/lib/session";
import { AccountMenu } from "./AccountMenu";
import { CartSync } from "./CartSync";

/** Partie dépendante de la session (cookie) : rendue à la requête, dans un <Suspense>. */
export async function AccountSlot() {
  const user = await getSessionUser();
  return (
    <>
      <CartSync userId={user?.id ?? null} />
      {user ? (
        <AccountMenu name={user.name ?? user.email ?? "Compte"} isAdmin={user.role === "ADMIN"} />
      ) : (
        <Link href="/connexion" className="rounded-full px-3 py-2 text-sm text-cream/80 transition hover:text-brass-light">
          Connexion
        </Link>
      )}
    </>
  );
}
