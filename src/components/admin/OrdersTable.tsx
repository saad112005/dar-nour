import { formatDate, formatPrice } from "@/lib/format";
import { OrderStatusSelect } from "./OrderStatusSelect";

type Order = {
  id: string;
  createdAt: Date;
  status: string;
  totalCents: number;
  city: string;
  user: { name: string; email: string };
  items: { productName: string; variantName: string; quantity: number }[];
};

export function OrdersTable({ orders }: { orders: Order[] }) {
  if (orders.length === 0) return <p className="rounded-2xl border border-dashed border-cream/15 p-10 text-center text-cream/55">Aucune commande pour l&apos;instant.</p>;
  return (
    <div className="overflow-x-auto rounded-2xl border border-cream/10">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-night-2 text-xs uppercase tracking-wider text-cream/50">
          <tr>
            <th className="px-4 py-3">Commande</th>
            <th className="px-4 py-3">Client</th>
            <th className="px-4 py-3">Articles</th>
            <th className="px-4 py-3 text-right">Total</th>
            <th className="px-4 py-3">Statut</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-cream/10">
          {orders.map((o) => (
            <tr key={o.id} className="align-top">
              <td className="px-4 py-3">
                <p className="font-mono text-brass-light">#{o.id.slice(-8).toUpperCase()}</p>
                <p className="text-xs text-cream/45">{formatDate(o.createdAt)}</p>
              </td>
              <td className="px-4 py-3">
                <p>{o.user.name}</p>
                <p className="text-xs text-cream/45">{o.user.email} · {o.city}</p>
              </td>
              <td className="px-4 py-3 text-xs text-cream/70">
                {o.items.map((i, k) => (
                  <p key={k}>{i.quantity} × {i.productName} <span className="text-cream/40">({i.variantName})</span></p>
                ))}
              </td>
              <td className="px-4 py-3 text-right font-medium tabular-nums">{formatPrice(o.totalCents)}</td>
              <td className="px-4 py-3"><OrderStatusSelect id={o.id} status={o.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
