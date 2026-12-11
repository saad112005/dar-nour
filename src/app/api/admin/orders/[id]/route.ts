import { prisma } from "@/lib/prisma";
import { json, notFound, parseBody, route } from "@/lib/api";
import { requireAdmin } from "@/lib/session";
import { objectId, orderStatusSchema } from "@/lib/validation";

/** PATCH /api/admin/orders/[id] — change le statut d'une commande. */
export const PATCH = route(async (req: Request, ctx: RouteContext<"/api/admin/orders/[id]">) => {
  await requireAdmin();
  const { id } = await ctx.params;
  if (!objectId.safeParse(id).success) throw notFound("Commande");
  const { status } = await parseBody(req, orderStatusSchema);
  const exists = await prisma.order.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw notFound("Commande");
  const order = await prisma.order.update({ where: { id }, data: { status } });
  return json({ order });
});
