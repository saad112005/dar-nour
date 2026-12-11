import { requireAdminPage } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function NewProduct() {
  await requireAdminPage("/admin/produits/nouveau");
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <section>
      <h2 className="mb-6 font-serif text-2xl">Nouveau produit</h2>
      <ProductForm categories={categories} />
    </section>
  );
}
