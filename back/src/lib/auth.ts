import type { NextFunction, Request, Response } from "express";
import { decode } from "@auth/core/jwt";
import { forbidden, unauthorized } from "./errors.js";

export type SessionUser = { id: string; email?: string | null; name?: string | null; role: "USER" | "ADMIN" };

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: SessionUser | null;
    }
  }
}

// Cookies de session posés par Auth.js côté front (HTTPS en production, HTTP en local)
const COOKIE_NAMES = ["__Secure-authjs.session-token", "authjs.session-token"];

/**
 * Lit la session Auth.js transmise par le front (cookie chiffré JWE).
 * Le back et le front partagent AUTH_SECRET : le back peut donc vérifier l'identité
 * sans base de sessions ni appel supplémentaire.
 */
export async function readSession(req: Request, _res: Response, next: NextFunction) {
  req.user = null;
  const secret = process.env.AUTH_SECRET;
  if (!secret) return next();
  for (const name of COOKIE_NAMES) {
    const token = req.cookies?.[name];
    if (!token) continue;
    try {
      const payload = await decode({ token, secret, salt: name });
      if (payload?.id && typeof payload.id === "string") {
        req.user = {
          id: payload.id,
          email: payload.email ?? null,
          name: payload.name ?? null,
          role: payload.role === "ADMIN" ? "ADMIN" : "USER",
        };
      }
    } catch {
      // cookie invalide ou expiré : on reste anonyme
    }
    break;
  }
  next();
}

export function requireUser(req: Request): SessionUser {
  if (!req.user) throw unauthorized();
  return req.user;
}

export function requireAdmin(req: Request): SessionUser {
  const user = requireUser(req);
  if (user.role !== "ADMIN") throw forbidden();
  return user;
}
