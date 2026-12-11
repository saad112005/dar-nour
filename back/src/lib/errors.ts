import type { ErrorRequestHandler, NextFunction, Request, Response } from "express";
import { z } from "zod";
import prismaPkg from "@prisma/client";

const { Prisma } = prismaPkg;

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const unauthorized = () => new ApiError(401, "UNAUTHORIZED", "Connexion requise");
export const forbidden = () => new ApiError(403, "FORBIDDEN", "Accès réservé aux administrateurs");
export const notFound = (what = "Ressource") => new ApiError(404, "NOT_FOUND", `${what} introuvable`);

/** Valide une valeur avec un schéma Zod, ou lève une erreur 400 propre. */
export function validate<S extends z.ZodType>(schema: S, value: unknown, message = "Données invalides"): z.infer<S> {
  const result = schema.safeParse(value);
  if (!result.success) throw new ApiError(400, "VALIDATION_ERROR", message, z.flattenError(result.error));
  return result.data;
}

/** Route 404 JSON pour tout ce qui n'existe pas. */
export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({ error: { code: "NOT_FOUND", message: `Route ${req.method} ${req.path} introuvable` } });
}

/** Middleware d'erreurs : toute erreur devient { error: { code, message, details? } } avec le bon code HTTP. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next: NextFunction) => {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message, details: err.details } });
    return;
  }
  // JSON mal formé (express.json)
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ error: { code: "INVALID_JSON", message: "Corps de requête JSON invalide" } });
    return;
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      res.status(409).json({ error: { code: "CONFLICT", message: "Cette valeur existe déjà (champ unique)" } });
      return;
    }
    if (err.code === "P2025") {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "Ressource introuvable" } });
      return;
    }
  }
  console.error("[api] erreur inattendue", err);
  res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Erreur interne du serveur" } });
};
