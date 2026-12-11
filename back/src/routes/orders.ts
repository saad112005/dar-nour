import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { ApiError, notFound, validate } from "../lib/errors.js";
import { requireUser } from "../lib/auth.js";
import { objectId, orderCreateSchema } from "../lib/validation.js";
import { shippingFor } from "../lib/format.js";

export const orders = Router();

export const orderInclude = {
  items: {
    select: {
      id: true,
      productName: true,
      variantName: true,
      unitPriceCents: true,
      quantity: true,
      product: { select: { slug: true, model3d: true } },
      variant: { select: { color: true, accent: true } },
    },
  },
} as const;

/** Algorithme de Luhn : vérifie qu'un numéro de carte est plausible. */
function luhn(num: string) {
  let sum = 0;
  let double = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let d = Number(num[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}
const DECLINED_TEST_CARD = "4000000000000002";

/** GET /api/orders — historique des commandes de l'utilisateur connecté. */
orders.get("/orders", async (req, res) => {
  const user = requireUser(req);
  const list = await prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: orderInclude });
  res.json({ orders: list });
});

/** GET /api/orders/:id — une commande de l'utilisateur connecté. */
orders.get("/orders/:id", async (req, res) => {
  const user = requireUser(req);
  if (!objectId.safeParse(req.params.id).success) throw notFound("Commande");
  const order = await prisma.order.findFirst({ where: { id: req.params.id, userId: user.id }, include: orderInclude });
  if (!order) throw notFound("Commande");
  res.json({ order });
});

/**
 * POST /api/orders — passe une commande (paiement simulé).
 * Prix recalculés côté serveur, stock vérifié et décrémenté en transaction, panier vidé.
 */
orders.post("/orders", async (req, res) => {
  const user = requireUser(req);
  const { items, shipping, payment } = validate(orderCreateSchema, req.body);

  if (!luhn(payment.cardNumber)) throw new ApiError(400, "INVALID_CARD", "Numéro de carte invalide (essayez 4242 4242 4242 4242)");
  const [mm, yy] = payment.expiry.split("/").map(Number);
  if (new Date(2000 + yy, mm, 1) <= new Date()) throw new ApiError(400, "CARD_EXPIRED", "Carte expirée");
  if (payment.cardNumber === DECLINED_TEST_CARD) throw new ApiError(402, "PAYMENT_DECLINED", "Paiement refusé par la banque (carte de test)");

  const qtyByVariant = new Map<string, number>();
  for (const it of items) qtyByVariant.set(it.variantId, (qtyByVariant.get(it.variantId) ?? 0) + it.quantity);

  const variants = await prisma.variant.findMany({
    where: { id: { in: [...qtyByVariant.keys()] } },
    include: { product: { select: { id: true, name: true, priceCents: true, published: true } } },
  });
  if (variants.length !== qtyByVariant.size || variants.some((v) => !v.product.published)) {
    throw new ApiError(400, "UNKNOWN_ITEM", "Un article du panier n'est plus disponible");
  }

  const lines = variants.map((v) => ({ variant: v, quantity: qtyByVariant.get(v.id)!, unitPriceCents: v.product.priceCents + v.priceDeltaCents }));
  const subtotal = lines.reduce((s, l) => s + l.unitPriceCents * l.quantity, 0);
  const shippingCents = shippingFor(subtotal);

  const order = await prisma.$transaction(async (tx) => {
    for (const l of lines) {
      const r = await tx.variant.updateMany({
        where: { id: l.variant.id, stock: { gte: l.quantity } },
        data: { stock: { decrement: l.quantity } },
      });
      if (r.count === 0) {
        throw new ApiError(409, "OUT_OF_STOCK", `Stock insuffisant pour « ${l.variant.product.name} — ${l.variant.name} » (${l.variant.stock} restant)`);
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

  res.status(201).json({ order });
});
