import { prisma } from "@/lib/prisma";
import { ApiError, json, notFound, parseBody, route } from "@/lib/api";
import { requireAdmin } from "@/lib/session";
import { objectId, productInput } from "@/lib/validation";
import { saveProduct } from "@/lib/admin";

type Ctx = RouteContext<"/api/admin/products/[id]">;

async function productId(ctx: Ctx) {
  const { id } = await ctx.params;
  if (!objectId.safeParse(id).success) throw notFound("Produit");
  return id;
}

/** GET /api/admin/products/[id] */
export const GET = route(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  const id = await productId(ctx);
  const product = await prisma.product.findUnique({ where: { id }, include: { variants: true, category: true } });
  if (!product) throw notFound("Produit");
  return json({ product });
});

/** PATCH /api/admin/products/[id] — mise à jour complète (champs + variantes). */
export const PATCH = route(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const id = await productId(ctx);
  const exists = await prisma.product.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw notFound("Produit");
  const data = await parseBody(req, productInput);
  const product = await saveProduct(data, id);
  return json({ product });
});

/** DELETE /api/admin/products/[id] — les commandes passées gardent leur copie du nom/prix. */
export const DELETE = route(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  const id = await productId(ctx);
  const exists = await prisma.product.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw notFound("Produit");
  try {
    await prisma.product.delete({ where: { id } });
  } catch {
    throw new ApiError(409, "CONFLICT", "Impossible de supprimer ce produit");
  }
  return new Response(null, { status: 204 });
});
