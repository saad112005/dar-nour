import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { validate } from "../lib/errors.js";
import { requireUser } from "../lib/auth.js";
import { cartSyncSchema } from "../lib/validation.js";

export const cart = Router();

async function getCart(userId: string) {
  const rows = await prisma.cartItem.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    include: { variant: { include: { product: true } } },
  });
  return rows
    .filter((r) => r.variant.product.published)
    .map((r) => ({
      variantId: r.variantId,
      quantity: r.quantity,
      productSlug: r.variant.product.slug,
      productName: r.variant.product.name,
      variantName: r.variant.name,
      color: r.variant.color,
      accent: r.variant.accent,
      model3d: r.variant.product.model3d,
      unitPriceCents: r.variant.product.priceCents + r.variant.priceDeltaCents,
      stock: r.variant.stock,
    }));
}

/** GET /api/cart — panier de l'utilisateur connecté. */
cart.get("/cart", async (req, res) => {
  const user = requireUser(req);
  res.json({ items: await getCart(user.id) });
});

/**
 * POST /api/cart — synchronise le panier.
 * mode "merge" : additionne avec le panier en base (après connexion)
 * mode "replace" : le panier envoyé devient le panier en base. Quantité 0 = suppression.
 */
cart.post("/cart", async (req, res) => {
  const user = requireUser(req);
  const { mode, items } = validate(cartSyncSchema, req.body);

  const wanted = new Map<string, number>();
  for (const it of items) wanted.set(it.variantId, (wanted.get(it.variantId) ?? 0) + it.quantity);

  const variants = await prisma.variant.findMany({ where: { id: { in: [...wanted.keys()] } }, select: { id: true, stock: true } });
  const valid = new Map(variants.map((v) => [v.id, v.stock]));
  const existing = await prisma.cartItem.findMany({ where: { userId: user.id } });
  const current = new Map(existing.map((e) => [e.variantId, e.quantity]));

  const next = new Map<string, number>(mode === "merge" ? current : []);
  for (const [variantId, qty] of wanted) {
    if (!valid.has(variantId)) continue;
    const base = mode === "merge" ? (next.get(variantId) ?? 0) : 0;
    next.set(variantId, Math.min(base + qty, 20, valid.get(variantId) ?? 0));
  }

  const ops = [];
  for (const [variantId, quantity] of next) {
    if (quantity <= 0) {
      if (current.has(variantId)) ops.push(prisma.cartItem.delete({ where: { userId_variantId: { userId: user.id, variantId } } }));
      continue;
    }
    ops.push(
      prisma.cartItem.upsert({
        where: { userId_variantId: { userId: user.id, variantId } },
        create: { userId: user.id, variantId, quantity },
        update: { quantity },
      }),
    );
  }
  if (mode === "replace") {
    const removed = [...current.keys()].filter((id) => !next.has(id));
    if (removed.length) ops.push(prisma.cartItem.deleteMany({ where: { userId: user.id, variantId: { in: removed } } }));
  }
  if (ops.length) await prisma.$transaction(ops);

  res.json({ items: await getCart(user.id) });
});
