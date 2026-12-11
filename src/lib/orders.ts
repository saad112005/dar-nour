import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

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

export async function listUserOrders(userId: string) {
  await connection();
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: orderInclude,
  });
}

export async function getUserOrder(userId: string, id: string) {
  await connection();
  return prisma.order.findFirst({ where: { id, userId }, include: orderInclude });
}

/** Algorithme de Luhn : vérifie qu'un numéro de carte est plausible. */
export function luhn(num: string): boolean {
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

/** Carte de test qui simule un refus de paiement. */
export const DECLINED_TEST_CARD = "4000000000000002";
