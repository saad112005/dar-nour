"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ORDER_STATUS_LABEL } from "@/lib/format";

export function OrderStatusSelect({ id, status }: { id: string; status: string }) {
  const [value, setValue] = useState(status);
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  async function change(next: string) {
    const prev = value;
    setValue(next);
    setError(false);
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) {
      setValue(prev);
      setError(true);
      return;
    }
    startTransition(() => router.refresh());
  }

  return (
    <select
      value={value}
      onChange={(e) => change(e.target.value)}
      disabled={pending}
      aria-label="Statut de la commande"
      className={`rounded-lg border bg-night px-2 py-1.5 text-xs ${error ? "border-terracotta" : "border-cream/15"}`}
    >
      {Object.entries(ORDER_STATUS_LABEL).map(([k, label]) => (
        <option key={k} value={k}>{label}</option>
      ))}
    </select>
  );
}
