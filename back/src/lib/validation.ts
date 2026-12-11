import { z } from "zod";

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Identifiant invalide");

export const MODEL_KINDS = ["lantern", "teapot", "vase", "tagine", "pouf", "tray", "bowl"] as const;
const hex = z.string().regex(/^#[0-9a-f]{6}$/i, "Couleur hexadécimale attendue (#RRGGBB)");

// ---------- Catalogue ----------
export const productQuerySchema = z.object({
  category: z.string().trim().max(60).optional(),
  q: z.string().trim().max(80).optional(),
  min: z.coerce.number().int().min(0).optional(),
  max: z.coerce.number().int().min(0).optional(),
  sort: z.enum(["featured", "price-asc", "price-desc", "newest"]).default("featured"),
  featured: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});
export type ProductQuery = z.infer<typeof productQuerySchema>;

// ---------- Auth ----------
export const registerSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères").max(60),
  email: z.email("Adresse e-mail invalide").trim().toLowerCase(),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères")
    .max(72, "72 caractères maximum"),
});

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1).max(72),
});

// ---------- Panier ----------
export const cartItemInput = z.object({
  variantId: objectId,
  quantity: z.number().int().min(0).max(20),
});

export const cartSyncSchema = z.object({
  mode: z.enum(["merge", "replace"]).default("replace"),
  items: z.array(cartItemInput).max(50),
});

// ---------- Commande ----------
export const shippingSchema = z.object({
  fullName: z.string().trim().min(3, "Nom complet requis").max(80),
  address: z.string().trim().min(6, "Adresse trop courte").max(160),
  city: z.string().trim().min(2, "Ville requise").max(60),
  phone: z
    .string()
    .trim()
    .regex(/^(\+212|0)[5-7]\d{8}$/, "Numéro marocain attendu (ex : 0612345678)"),
});

export const paymentSchema = z.object({
  cardName: z.string().trim().min(3, "Nom du titulaire requis").max(80),
  cardNumber: z
    .string()
    .transform((v) => v.replace(/\s+/g, ""))
    .pipe(z.string().regex(/^\d{16}$/, "16 chiffres attendus")),
  expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Format MM/AA"),
  cvc: z.string().regex(/^\d{3,4}$/, "CVC invalide"),
});

export const orderCreateSchema = z.object({
  items: z
    .array(cartItemInput.extend({ quantity: z.number().int().min(1).max(20) }))
    .min(1, "Le panier est vide")
    .max(50),
  shipping: shippingSchema,
  payment: paymentSchema,
});

// ---------- Admin ----------
export const variantInput = z.object({
  id: objectId.optional(),
  name: z.string().trim().min(2).max(60),
  sku: z.string().trim().min(3).max(40).toUpperCase(),
  color: hex,
  accent: hex,
  priceDeltaCents: z.number().int().min(-1_000_000).max(1_000_000).default(0),
  stock: z.number().int().min(0).max(100_000),
});

export const productInput = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug : minuscules, chiffres et tirets"),
  tagline: z.string().trim().min(2).max(140),
  description: z.string().trim().min(10).max(4000),
  priceCents: z.number().int().min(100).max(10_000_000),
  material: z.string().trim().min(2).max(120),
  dimensions: z.string().trim().min(2).max(120),
  origin: z.string().trim().min(2).max(80),
  model3d: z
    .string()
    .trim()
    .regex(new RegExp(`^(${MODEL_KINDS.join("|")})(:[a-z]+)?$`), "Modèle 3D inconnu"),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  categoryId: objectId,
  variants: z.array(variantInput).min(1, "Au moins une variante").max(12),
});

export const orderStatusSchema = z.object({
  status: z.enum(["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"]),
});
