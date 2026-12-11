import { Suspense } from "react";
import { AuthForm } from "./AuthForm";
import { ProductIllustration } from "./ProductIllustration";

export function AuthLayout({ mode, title, subtitle }: { mode: "login" | "register"; title: string; subtitle: string }) {
  return (
    <div className="mx-auto grid max-w-5xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2">
      <div className="moorish-pattern hidden h-full min-h-[480px] items-center justify-center rounded-3xl border border-cream/10 bg-night-2 md:flex">
        <ProductIllustration model3d="lantern" color="#C8963E" accent="#F2A93B" className="h-80" />
      </div>
      <div>
        <h1 className="font-serif text-5xl">{title}</h1>
        <p className="mb-8 mt-3 text-cream/60">{subtitle}</p>
        <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-night-2" />}>
          <AuthForm mode={mode} />
        </Suspense>
      </div>
    </div>
  );
}
