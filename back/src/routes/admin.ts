import { Router, type NextFunction, type Request, type Response } from "express";
import type { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { ApiError, notFound, validate } from "../lib/errors.js";
import { requireAdmin } from "../lib/auth.js";
import { objectId, orderStatusSchema, productInput } from "../lib/validation.js";

export const admin = Router();

// Toutes les routes /api/admin/* : 401 si non connecté, 403 si pas admin
admin.use((req: Request, _res: Response, next: NextFunction) => {
  requireAdmin(req);
  next();
});

function idParam(req: Request, what: string) {
  const id = String(req.params.id);
  if (!objectId.safeParse(id).success) throw notFound(what);
  return id;
}

/** Crée ou met à jour un produit et synchronise ses variantes (transaction). */
async function saveProduct(data: z.infer<typeof productInput>, id?: string) {
  const { variants, ...fields } = data;
  return prisma.$transaction(async (tx) => {
    const product = id ? await tx.product.update({ where: { id }, data: fields }) : await tx.product.create({ data: fields });
    const existing = await tx.variant.findMany({ where: { productId: product.id }, select: { id: true } });
    const keep = new Set(variants.filter((v) => v.id).map((v) => v.id!));
    const toDelete = existing.filter((v) => !keep.has(v.id)).map((v) => v.id);
    if (toDelete.length) await tx.variant.deleteMany({ where: { id: { in: toDelete } } });
    for (const { id: variantId, ...v } of variants) {
      if (variantId && existing.some((e) => e.id === variantId)) await tx.variant.update({ where: { id: variantId }, data: v });
      else await tx.variant.create({ data: { ...v, productId: product.id } });
    }
    return tx.product.findUniqueOrThrow({ where: { id: product.id }, include: { variants: true, category: true } });
  });
}

/** GET /api/admin/stats — chiffres du tableau de bord. */
admin.get("/stats", async (_req, res) => {
  const [productCount, orderCount, revenue, lowStock, recent] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { totalCents: true }, where: { status: { not: "CANCELLED" } } }),
    prisma.variant.findMany({ where: { stock: { lte: 5 } }, include: { product: { select: { name: true, id: true } } }, orderBy: { stock: "asc" }, take: 6 }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { user: { select: { name: true, email: true } }, items: { select: { productName: true, variantName: true, quantity: true } } },
    }),
  ]);
  res.json({ productCount, orderCount, revenueCents: revenue._sum.totalCents ?? 0, lowStock, recentOrders: recent });
});

/** GET /api/admin/products — tous les produits (publiés ou non). */
admin.get("/products", async (_req, res) => {
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" }, include: { category: { select: { name: true } }, variants: true } });
  res.json({ products });
});

/** POST /api/admin/products — création avec variantes. */
admin.post("/products", async (req, res) => {
  const product = await saveProduct(validate(productInput, req.body));
  res.status(201).json({ product });
});

/** GET /api/admin/products/:id */
admin.get("/products/:id", async (req, res) => {
  const id = idParam(req, "Produit");
  const product = await prisma.product.findUnique({ where: { id }, include: { variants: true, category: true } });
  if (!product) throw notFound("Produit");
  res.json({ product });
});

/** PATCH /api/admin/products/:id — mise à jour complète (champs + variantes). */
admin.patch("/products/:id", async (req, res) => {
  const id = idParam(req, "Produit");
  if (!(await prisma.product.findUnique({ where: { id }, select: { id: true } }))) throw notFound("Produit");
  const product = await saveProduct(validate(productInput, req.body), id);
  res.json({ product });
});

/** DELETE /api/admin/products/:id — les commandes gardent leur copie du nom et du prix. */
admin.delete("/products/:id", async (req, res) => {
  const id = idParam(req, "Produit");
  if (!(await prisma.product.findUnique({ where: { id }, select: { id: true } }))) throw notFound("Produit");
  try {
    await prisma.product.delete({ where: { id } });
  } catch {
    throw new ApiError(409, "CONFLICT", "Impossible de supprimer ce produit");
  }
  res.status(204).end();
});

/** GET /api/admin/orders — toutes les commandes. */
admin.get("/orders", async (_req, res) => {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      user: { select: { name: true, email: true } },
      items: { select: { productName: true, variantName: true, quantity: true, unitPriceCents: true } },
    },
  });
  res.json({ orders });
});

/** PATCH /api/admin/orders/:id — change le statut. */
admin.patch("/orders/:id", async (req, res) => {
  const id = idParam(req, "Commande");
  const { status } = validate(orderStatusSchema, req.body);
  if (!(await prisma.order.findUnique({ where: { id }, select: { id: true } }))) throw notFound("Commande");
  const order = await prisma.order.update({ where: { id }, data: { status } });
  res.json({ order });
});
