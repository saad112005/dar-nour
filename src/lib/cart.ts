import { prisma } from "@/lib/prisma";

export type CartLine = {
  variantId: string;
  quantity: number;
  productSlug: string;
  productName: string;
  variantName: string;
  color: string;
  accent: string;
  model3d: string;
  unitPriceCents: number;
  stock: number;
};

export async function getCart(userId: string): Promise<CartLine[]> {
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
