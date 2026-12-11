import { Router } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { notFound, validate } from "../lib/errors.js";
import { productQuerySchema } from "../lib/validation.js";

export const catalog = Router();

export const productListSelect = {
  id: true,
  slug: true,
  name: true,
  tagline: true,
  priceCents: true,
  model3d: true,
  featured: true,
  material: true,
  createdAt: true,
  category: { select: { name: true, slug: true } },
  variants: { select: { id: true, name: true, color: true, accent: true, priceDeltaCents: true, stock: true } },
} satisfies Prisma.ProductSelect;

/**
 * GET /api/products
 * ?category=luminaires&min=100&max=900&q=laiton&sort=price-asc&featured=true&limit=4
 */
catalog.get("/products", async (req, res) => {
  const query = validate(productQuerySchema, req.query, "Paramètres de filtre invalides");
  const where: Prisma.ProductWhereInput = { published: true };

  if (query.category) where.category = { slug: query.category };
  if (query.featured) where.featured = true;
  if (query.min !== undefined || query.max !== undefined) {
    where.priceCents = {
      ...(query.min !== undefined ? { gte: query.min * 100 } : {}),
      ...(query.max !== undefined ? { lte: query.max * 100 } : {}),
    };
  }
  if (query.q) {
    where.OR = [
      { name: { contains: query.q, mode: "insensitive" } },
      { tagline: { contains: query.q, mode: "insensitive" } },
      { material: { contains: query.q, mode: "insensitive" } },
      { description: { contains: query.q, mode: "insensitive" } },
    ];
  }
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    query.sort === "price-asc" ? [{ priceCents: "asc" }]
      : query.sort === "price-desc" ? [{ priceCents: "desc" }]
        : query.sort === "newest" ? [{ createdAt: "desc" }]
          : [{ featured: "desc" }, { name: "asc" }];

  const products = await prisma.product.findMany({ where, orderBy, take: query.limit, select: productListSelect });
  res.json({ count: products.length, products });
});

/** GET /api/products/:slug — fiche produit avec variantes. */
catalog.get("/products/:slug", async (req, res) => {
  const product = await prisma.product.findFirst({
    where: { slug: req.params.slug, published: true },
    include: { category: { select: { name: true, slug: true } }, variants: { orderBy: { priceDeltaCents: "asc" } } },
  });
  if (!product) throw notFound("Produit");
  res.json({ product });
});

/** GET /api/categories — catégories avec nombre de produits publiés. */
catalog.get("/categories", async (_req, res) => {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, description: true, _count: { select: { products: { where: { published: true } } } } },
  });
  res.json({ categories });
});
