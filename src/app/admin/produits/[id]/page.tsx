import { requireAdminPage } from "@/lib/session";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { objectId } from "@/lib/validation";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage("/admin/produits");
  const { id } = await params;
  if (!objectId.safeParse(id).success) notFound();
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { variants: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();
  return (
    <section>
      <h2 className="mb-6 font-serif text-2xl">Modifier « {product.name} »</h2>
      <ProductForm
        categories={categories}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          tagline: product.tagline,
          description: product.description,
          priceCents: product.priceCents,
          material: product.material,
          dimensions: product.dimensions,
          origin: product.origin,
          model3d: product.model3d,
          featured: product.featured,
          published: product.published,
          categoryId: product.categoryId,
          variants: product.variants.map((v) => ({
            id: v.id, name: v.name, sku: v.sku, color: v.color, accent: v.accent, priceDeltaCents: v.priceDeltaCents, stock: v.stock,
          })),
        }}
      />
    </section>
  );
}
