import { prisma } from "@/lib/prisma";
import { json, route } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

/** GET /api/admin/orders — toutes les commandes, les plus récentes d'abord. */
export const GET = route(async () => {
  await requireAdmin();
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      user: { select: { name: true, email: true } },
      items: { select: { productName: true, variantName: true, quantity: true, unitPriceCents: true } },
    },
  });
  return json({ orders });
});
