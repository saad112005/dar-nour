import type { Metadata } from "next";
import { AuthLayout } from "@/components/AuthLayout";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return <AuthLayout mode="login" title="Bon retour" subtitle="Connectez-vous pour retrouver votre panier et vos commandes." />;
}
