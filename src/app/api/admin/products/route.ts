import { prisma } from "@/lib/prisma";
import { json, parseBody, route } from "@/lib/api";
import { requireAdmin } from "@/lib/session";
import { productInput } from "@/lib/validation";
import { saveProduct } from "@/lib/admin";

/** GET /api/admin/products — tous les produits (publiés ou non). */
export const GET = route(async () => {
  await requireAdmin();
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { category: { select: { name: true } }, variants: true },
  });
  return json({ products });
});

/** POST /api/admin/products — création d'un produit avec ses variantes. */
export const POST = route(async (req: Request) => {
  await requireAdmin();
  const data = await parseBody(req, productInput);
  const product = await saveProduct(data);
  return json({ product }, 201);
});
