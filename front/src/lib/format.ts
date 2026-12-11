/** Prix stockés en centimes de dirham (MAD). */
export function formatPrice(cents: number): string {
  const value = cents / 100;
  return `${value.toLocaleString("fr-FR", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} DH`;
}

export const FREE_SHIPPING_THRESHOLD = 100_000; // 1 000 DH
export const SHIPPING_COST = 4_900; // 49 DH

export function shippingFor(subtotalCents: number): number {
  if (subtotalCents === 0) return 0;
  return subtotalCents >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export const ORDER_STATUS_LABEL: Record<string, string> = {
  PENDING: "En attente",
  PAID: "Payée",
  SHIPPED: "Expédiée",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
};
