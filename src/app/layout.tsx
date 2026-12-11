import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "@fontsource-variable/inter";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { AccountSlot } from "@/components/AccountSlot";

export const metadata: Metadata = {
  title: { default: "Dar Nour — Artisanat marocain en 3D", template: "%s · Dar Nour" },
  description:
    "Lanternes ajourées, théières berrad, tajines et poufs faits main à Fès. Explorez chaque pièce en 3D avant de commander.",
  applicationName: "Dar Nour",
};

export const viewport: Viewport = {
  themeColor: "#0e1a2b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className="min-h-dvh">
        <Header
          account={
            <Suspense fallback={<span className="h-9 w-20 animate-pulse rounded-full bg-night-2" />}>
              <AccountSlot />
            </Suspense>
          }
        />
        <main>{children}</main>
        <Footer />
        <CartDrawer />
      </body>
    </html>
  );
}
