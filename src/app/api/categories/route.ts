import { json, route } from "@/lib/api";
import { listCategories } from "@/lib/products";

/** GET /api/categories — catégories avec nombre de produits. */
export const GET = route(async () => json({ categories: await listCategories() }));
