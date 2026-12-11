import { prisma } from "@/lib/prisma";
import { ApiError, json, parseBody, route } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { orderCreateSchema } from "@/lib/validation";
import { shippingFor } from "@/lib/format";
import { DECLINED_TEST_CARD, listUserOrders, luhn, orderInclude } from "@/lib/orders";

/** GET /api/orders — historique des commandes de l'utilisateur connecté. */
export const GET = route(async () => {
  const user = await requireUser();
  return json({ orders: await listUserOrders(user.id) });
});

/**
 * POST /api/orders — passe une commande (paiement simulé).
 * Les prix sont recalculés côté serveur, le stock est vérifié et décrémenté
 * dans une transaction, puis le panier en base est vidé.
 */
export const POST = route(async (req: Request) => {
  const user = await requireUser();
  const { items, shipping, payment } = await parseBody(req, orderCreateSchema);

  // --- Paiement simulé ---
  if (!luhn(payment.cardNumber)) {
    throw new ApiError(400, "INVALID_CARD", "Numéro de carte invalide (essayez 4242 4242 4242 4242)");
  }
  const [mm, yy] = payment.expiry.split("/").map(Number);
  const now = new Date();
  const expiryEnd = new Date(2000 + yy, mm, 1); // 1er jour du mois suivant
  if (expiryEnd <= now) throw new ApiError(400, "CARD_EXPIRED", "Carte expirée");
  if (payment.cardNumber === DECLINED_TEST_CARD) {
    throw new ApiError(402, "PAYMENT_DECLINED", "Paiement refusé par la banque (carte de test)");
  }

  // --- Regroupe les lignes par variante ---
  const qtyByVariant = new Map<string, number>();
  for (const it of items) qtyByVariant.set(it.variantId, (qtyByVariant.get(it.variantId) ?? 0) + it.quantity);

  const variants = await prisma.variant.findMany({
    where: { id: { in: [...qtyByVariant.keys()] } },
    include: { product: { select: { id: true, name: true, priceCents: true, published: true } } },
  });
  if (variants.length !== qtyByVariant.size || variants.some((v) => !v.product.published)) {
    throw new ApiError(400, "UNKNOWN_ITEM", "Un article du panier n'est plus disponible");
  }

  const lines = variants.map((v) => ({
    variant: v,
    quantity: qtyByVariant.get(v.id)!,
    unitPriceCents: v.product.priceCents + v.priceDeltaCents,
  }));
  const subtotal = lines.reduce((s, l) => s + l.unitPriceCents * l.quantity, 0);
  const shippingCents = shippingFor(subtotal);

  const order = await prisma.$transaction(async (tx) => {
    for (const l of lines) {
      const res = await tx.variant.updateMany({
        where: { id: l.variant.id, stock: { gte: l.quantity } },
        data: { stock: { decrement: l.quantity } },
      });
      if (res.count === 0) {
        throw new ApiError(
          409,
          "OUT_OF_STOCK",
          `Stock insuffisant pour « ${l.variant.product.name} — ${l.variant.name} » (${l.variant.stock} restant)`,
        );
      }
    }
    const created = await tx.order.create({
      data: {
        userId: user.id,
        status: "PAID",
        totalCents: subtotal + shippingCents,
        shippingCents,
        ...shipping,
        paymentMethod: `simulated •••• ${payment.cardNumber.slice(-4)}`,
        items: {
          create: lines.map((l) => ({
            productId: l.variant.product.id,
            variantId: l.variant.id,
            productName: l.variant.product.name,
            variantName: l.variant.name,
            unitPriceCents: l.unitPriceCents,
            quantity: l.quantity,
          })),
        },
      },
      include: orderInclude,
    });
    await tx.cartItem.deleteMany({ where: { userId: user.id } });
    return created;
  });

  return json({ order }, 201);
});
