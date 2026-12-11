/**
 * Client HTTP serveur → API back (Express).
 * Les Server Components appellent le back ici ; le navigateur, lui, passe par
 * le proxy /api/* déclaré dans next.config.ts.
 */
import { cookies } from "next/headers";
import { connection } from "next/server";
import type {
  AdminProduct, AdminOrder, AdminStats, Category, Order, ProductDetail, ProductListItem,
} from "./types";

export const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

export class BackendError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function call<T>(path: string, { auth = false } = {}): Promise<T> {
  await connection(); // données fraîches : rendu à la requête, jamais pendant le build
  const headers: Record<string, string> = { accept: "application/json" };
  if (auth) headers.cookie = (await cookies()).toString(); // transmet la session Auth.js au back
  const res = await fetch(`${BACKEND_URL}${path}`, { headers });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new BackendError(res.status, body?.error?.message ?? `Erreur API ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function orNull<T>(p: Promise<T>): Promise<T | null> {
  try {
    return await p;
  } catch (e) {
    if (e instanceof BackendError && e.status === 404) return null;
    throw e;
  }
}

// ---------- Catalogue (public) ----------
export async function listProducts(params: Record<string, string | undefined>) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]);
  return (await call<{ products: ProductListItem[] }>(`/api/products?${qs}`)).products;
}
export async function getFeaturedProducts(limit = 4) {
  return (await call<{ products: ProductListItem[] }>(`/api/products?featured=true&limit=${limit}`)).products;
}
export async function listCategories() {
  return (await call<{ categories: Category[] }>("/api/categories")).categories;
}
export async function getProductBySlug(slug: string) {
  return (await orNull(call<{ product: ProductDetail }>(`/api/products/${encodeURIComponent(slug)}`)))?.product ?? null;
}

// ---------- Compte (session) ----------
export async function listMyOrders() {
  return (await call<{ orders: Order[] }>("/api/orders", { auth: true })).orders;
}
export async function getMyOrder(id: string) {
  return (await orNull(call<{ order: Order }>(`/api/orders/${encodeURIComponent(id)}`, { auth: true })))?.order ?? null;
}

// ---------- Admin (session admin) ----------
export const getAdminStats = () => call<AdminStats>("/api/admin/stats", { auth: true });
export async function listAdminProducts() {
  return (await call<{ products: AdminProduct[] }>("/api/admin/products", { auth: true })).products;
}
export async function getAdminProduct(id: string) {
  return (await orNull(call<{ product: AdminProduct }>(`/api/admin/products/${encodeURIComponent(id)}`, { auth: true })))?.product ?? null;
}
export async function listAdminOrders() {
  return (await call<{ orders: AdminOrder[] }>("/api/admin/orders", { auth: true })).orders;
}
