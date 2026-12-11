import { requireAdminPage } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { OrdersTable } from "@/components/admin/OrdersTable";

export default async function AdminOrders() {
  await requireAdminPage("/admin/commandes");
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { user: { select: { name: true, email: true } }, items: { select: { productName: true, variantName: true, quantity: true } } },
  });
  return (
    <section>
      <h2 className="mb-4 font-serif text-2xl">Toutes les commandes <span className="text-base text-cream/45">({orders.length})</span></h2>
      <OrdersTable orders={orders} />
    </section>
  );
}
