"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { z } from "zod";
import { registerSchema } from "@/lib/validation";

/** N'accepte que des chemins internes (évite les redirections ouvertes). */
function safeCallback(url: string | null) {
  return url && url.startsWith("/") && !url.startsWith("//") ? url : "/compte";
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = safeCallback(params.get("callbackUrl"));
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setLoading(true);
    try {
      if (mode === "register") {
        const parsed = registerSchema.safeParse(fd);
        if (!parsed.success) {
          const fe = z.flattenError(parsed.error).fieldErrors;
          setFieldErrors(Object.fromEntries(Object.entries(fe).map(([k, v]) => [k, v?.[0]])));
          return;
        }
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          setError(data?.error?.message ?? "Inscription impossible");
          return;
        }
      }
      const result = await signIn("credentials", { email: fd.email, password: fd.password, redirect: false });
      if (!result || result.error) {
        setError("E-mail ou mot de passe incorrect");
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Une erreur est survenue, réessayez.");
    } finally {
      setLoading(false);
    }
  }

  const isLogin = mode === "login";
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {!isLogin && (
        <label className="block">
          <span className="label">Nom</span>
          <input name="name" autoComplete="name" className="field" required />
          {fieldErrors.name && <span className="mt-1 block text-xs text-terracotta">{fieldErrors.name}</span>}
        </label>
      )}
      <label className="block">
        <span className="label">E-mail</span>
        <input name="email" type="email" autoComplete="email" className="field" required />
        {fieldErrors.email && <span className="mt-1 block text-xs text-terracotta">{fieldErrors.email}</span>}
      </label>
      <label className="block">
        <span className="label">Mot de passe</span>
        <input name="password" type="password" autoComplete={isLogin ? "current-password" : "new-password"} className="field" required minLength={isLogin ? 1 : 8} />
        {fieldErrors.password && <span className="mt-1 block text-xs text-terracotta">{fieldErrors.password}</span>}
      </label>
      {error && <p role="alert" className="rounded-lg bg-terracotta/15 p-3 text-sm text-[#f0a393]">{error}</p>}
      <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
        {loading ? "Un instant…" : isLogin ? "Se connecter" : "Créer mon compte"}
      </button>
      <p className="text-center text-sm text-cream/55">
        {isLogin ? (
          <>Pas encore de compte ? <Link className="text-brass-light hover:underline" href={`/inscription?callbackUrl=${encodeURIComponent(callbackUrl)}`}>Créer un compte</Link></>
        ) : (
          <>Déjà client ? <Link className="text-brass-light hover:underline" href={`/connexion?callbackUrl=${encodeURIComponent(callbackUrl)}`}>Se connecter</Link></>
        )}
      </p>
    </form>
  );
}
