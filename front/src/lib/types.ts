/** Types des réponses JSON de l'API back (dates sérialisées en chaînes). */
export type Variant = {
  id: string;
  name: string;
  sku?: string;
  color: string;
  accent: string;
  priceDeltaCents: number;
  stock: number;
};

export type ProductListItem = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  priceCents: number;
  model3d: string;
  featured: boolean;
  material: string;
  createdAt: string;
  category: { name: string; slug: string };
  variants: Variant[];
};

export type ProductDetail = Omit<ProductListItem, "variants"> & {
  description: string;
  dimensions: string;
  origin: string;
  published: boolean;
  categoryId: string;
  variants: (Variant & { sku: string })[];
};

export type Category = { id: string; name: string; slug: string; description: string; _count: { products: number } };

export type OrderItem = {
  id: string;
  productName: string;
  variantName: string;
  unitPriceCents: number;
  quantity: number;
  product: { slug: string; model3d: string } | null;
  variant: { color: string; accent: string } | null;
};

export type Order = {
  id: string;
  status: string;
  totalCents: number;
  shippingCents: number;
  fullName: string;
  address: string;
  city: string;
  phone: string;
  paymentMethod: string;
  createdAt: string;
  items: OrderItem[];
};

export type AdminOrder = {
  id: string;
  createdAt: string;
  status: string;
  totalCents: number;
  city: string;
  user: { name: string; email: string };
  items: { productName: string; variantName: string; quantity: number }[];
};

export type AdminProduct = ProductDetail & { category: { name: string } };

export type AdminStats = {
  productCount: number;
  orderCount: number;
  revenueCents: number;
  lowStock: (Variant & { product: { id: string; name: string } })[];
  recentOrders: AdminOrder[];
};
