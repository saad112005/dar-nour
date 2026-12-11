import { requireAdminPage } from "@/lib/session";
import { listAdminOrders } from "@/lib/backend";
import { OrdersTable } from "@/components/admin/OrdersTable";

export default async function AdminOrders() {
  await requireAdminPage("/admin/commandes");
  const orders = await listAdminOrders();
  return (
    <section>
      <h2 className="mb-4 font-serif text-2xl">Toutes les commandes <span className="text-base text-cream/45">({orders.length})</span></h2>
      <OrdersTable orders={orders} />
    </section>
  );
}
