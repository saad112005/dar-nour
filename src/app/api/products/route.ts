import type { NextRequest } from "next/server";
import { ApiError, json, route } from "@/lib/api";
import { listProducts } from "@/lib/products";
import { productQuerySchema } from "@/lib/validation";
import { z } from "zod";

/**
 * GET /api/products
 * Filtres : ?category=luminaires&min=100&max=900&q=laiton&sort=price-asc
 */
export const GET = route(async (req: NextRequest) => {
  const params = Object.fromEntries(req.nextUrl.searchParams);
  const parsed = productQuerySchema.safeParse(params);
  if (!parsed.success) {
    throw new ApiError(400, "VALIDATION_ERROR", "Paramètres de filtre invalides", z.flattenError(parsed.error));
  }
  const products = await listProducts(parsed.data);
  return json({ count: products.length, products });
});
