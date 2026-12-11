import { requireAdminPage } from "@/lib/session";
import { listCategories } from "@/lib/backend";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function NewProduct() {
  await requireAdminPage("/admin/produits/nouveau");
  const categories = (await listCategories()).map(({ id, name }) => ({ id, name }));
  return (
    <section>
      <h2 className="mb-6 font-serif text-2xl">Nouveau produit</h2>
      <ProductForm categories={categories} />
    </section>
  );
}
