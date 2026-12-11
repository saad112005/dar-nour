import type { Prisma } from "@prisma/client";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import type { ProductQuery } from "@/lib/validation";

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
  variants: {
    select: { id: true, name: true, color: true, accent: true, priceDeltaCents: true, stock: true },
  },
} satisfies Prisma.ProductSelect;

export type ProductListItem = Prisma.ProductGetPayload<{ select: typeof productListSelect }>;

export async function listProducts(query: ProductQuery): Promise<ProductListItem[]> {
  await connection(); // données fraîches : rendu à la requête, jamais pendant le build
  const where: Prisma.ProductWhereInput = { published: true };

  if (query.category) where.category = { slug: query.category };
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
    query.sort === "price-asc"
      ? [{ priceCents: "asc" }]
      : query.sort === "price-desc"
        ? [{ priceCents: "desc" }]
        : query.sort === "newest"
          ? [{ createdAt: "desc" }]
          : [{ featured: "desc" }, { name: "asc" }];

  return prisma.product.findMany({ where, orderBy, select: productListSelect });
}

export async function getProductBySlug(slug: string) {
  await connection();
  return prisma.product.findFirst({
    where: { slug, published: true },
    include: {
      category: { select: { name: true, slug: true } },
      variants: { orderBy: { priceDeltaCents: "asc" } },
    },
  });
}
export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;

export async function listCategories() {
  await connection();
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, description: true, _count: { select: { products: true } } },
  });
}

export async function getFeaturedProducts(limit = 4) {
  await connection();
  return prisma.product.findMany({
    where: { published: true, featured: true },
    take: limit,
    orderBy: { createdAt: "asc" },
    select: productListSelect,
  });
}
