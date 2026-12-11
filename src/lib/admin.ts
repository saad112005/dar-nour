import type { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { productInput } from "@/lib/validation";

type ProductInput = z.infer<typeof productInput>;

/** Crée ou met à jour un produit et synchronise ses variantes. */
export async function saveProduct(data: ProductInput, id?: string) {
  const { variants, ...fields } = data;

  return prisma.$transaction(async (tx) => {
    const product = id
      ? await tx.product.update({ where: { id }, data: fields })
      : await tx.product.create({ data: fields });

    const existing = await tx.variant.findMany({ where: { productId: product.id }, select: { id: true } });
    const keepIds = new Set(variants.filter((v) => v.id).map((v) => v.id!));

    // Variantes retirées du formulaire
    const toDelete = existing.filter((v) => !keepIds.has(v.id)).map((v) => v.id);
    if (toDelete.length) await tx.variant.deleteMany({ where: { id: { in: toDelete } } });

    for (const { id: variantId, ...v } of variants) {
      if (variantId && existing.some((e) => e.id === variantId)) {
        await tx.variant.update({ where: { id: variantId }, data: v });
      } else {
        await tx.variant.create({ data: { ...v, productId: product.id } });
      }
    }

    return tx.product.findUniqueOrThrow({
      where: { id: product.id },
      include: { variants: true, category: true },
    });
  });
}
