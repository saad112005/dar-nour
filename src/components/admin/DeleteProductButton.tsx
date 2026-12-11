"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  async function remove() {
    setLoading(true);
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    setLoading(false);
    setConfirming(false);
    if (res.ok) router.refresh();
  }

  if (!confirming) {
    return (
      <button onClick={() => setConfirming(true)} className="text-xs text-cream/50 hover:text-terracotta">
        Supprimer
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 text-xs">
      <span className="text-cream/60">Supprimer « {name} » ?</span>
      <button onClick={remove} disabled={loading} className="rounded bg-terracotta px-2 py-1 text-cream">{loading ? "…" : "Oui"}</button>
      <button onClick={() => setConfirming(false)} className="text-cream/60">Non</button>
    </span>
  );
}
