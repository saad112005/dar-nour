import { prisma } from "@/lib/prisma";
import { json, parseBody, route } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { cartSyncSchema } from "@/lib/validation";
import { getCart } from "@/lib/cart";

/** GET /api/cart — panier de l'utilisateur connecté. */
export const GET = route(async () => {
  const user = await requireUser();
  return json({ items: await getCart(user.id) });
});

/**
 * POST /api/cart — synchronise le panier.
 * mode "merge" : additionne avec le panier en base (ex. après connexion)
 * mode "replace" : le panier envoyé devient le panier en base
 * Une quantité 0 supprime la ligne.
 */
export const POST = route(async (req: Request) => {
  const user = await requireUser();
  const { mode, items } = await parseBody(req, cartSyncSchema);

  // Regroupe les doublons éventuels
  const wanted = new Map<string, number>();
  for (const it of items) wanted.set(it.variantId, (wanted.get(it.variantId) ?? 0) + it.quantity);

  // Ne garde que les variantes qui existent vraiment
  const variants = await prisma.variant.findMany({
    where: { id: { in: [...wanted.keys()] } },
    select: { id: true, stock: true },
  });
  const valid = new Map(variants.map((v) => [v.id, v.stock]));

  const existing = await prisma.cartItem.findMany({ where: { userId: user.id } });
  const current = new Map(existing.map((e) => [e.variantId, e.quantity]));

  const next = new Map<string, number>(mode === "merge" ? current : []);
  for (const [variantId, qty] of wanted) {
    if (!valid.has(variantId)) continue;
    const base = mode === "merge" ? (next.get(variantId) ?? 0) : 0;
    const total = Math.min(base + qty, 20, valid.get(variantId) ?? 0);
    next.set(variantId, total);
  }

  const ops = [];
  for (const [variantId, quantity] of next) {
    if (quantity <= 0) {
      if (current.has(variantId))
        ops.push(prisma.cartItem.delete({ where: { userId_variantId: { userId: user.id, variantId } } }));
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

  return json({ items: await getCart(user.id) });
});
