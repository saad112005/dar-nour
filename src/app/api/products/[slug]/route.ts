import { json, notFound, route } from "@/lib/api";
import { getProductBySlug } from "@/lib/products";

/** GET /api/products/[slug] — fiche produit avec variantes. */
export const GET = route(
  async (_req: Request, ctx: RouteContext<"/api/products/[slug]">) => {
    const { slug } = await ctx.params;
    const product = await getProductBySlug(slug);
    if (!product) throw notFound("Produit");
    return json({ product });
  },
);
