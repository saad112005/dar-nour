import type { Metadata } from "next";
import { AuthLayout } from "@/components/AuthLayout";

export const metadata: Metadata = { title: "Créer un compte" };

export default function RegisterPage() {
  return <AuthLayout mode="register" title="Créer un compte" subtitle="Suivez vos commandes et gardez votre panier sur tous vos appareils." />;
}
