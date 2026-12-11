import { NextResponse, connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@prisma/client";

export type ApiErrorBody = {
  error: { code: string; message: string; details?: unknown };
};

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

export const unauthorized = () =>
  new ApiError(401, "UNAUTHORIZED", "Connexion requise");
export const forbidden = () =>
  new ApiError(403, "FORBIDDEN", "Accès réservé aux administrateurs");
export const notFound = (what = "Ressource") =>
  new ApiError(404, "NOT_FOUND", `${what} introuvable`);

export function json<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

/** Lit et valide le corps JSON d'une requête avec un schéma Zod. */
export async function parseBody<S extends z.ZodType>(req: Request, schema: S): Promise<z.infer<S>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new ApiError(400, "INVALID_JSON", "Corps de requête JSON invalide");
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new ApiError(400, "VALIDATION_ERROR", "Données invalides", z.flattenError(result.error));
  }
  return result.data;
}

/** Transforme n'importe quelle erreur en réponse JSON avec le bon code HTTP. */
export function handleError(err: unknown) {
  if (err instanceof ApiError) {
    return NextResponse.json<ApiErrorBody>(
      { error: { code: err.code, message: err.message, details: err.details } },
      { status: err.status },
    );
  }
  if (err instanceof z.ZodError) {
    return NextResponse.json<ApiErrorBody>(
      { error: { code: "VALIDATION_ERROR", message: "Données invalides", details: z.flattenError(err) } },
      { status: 400 },
    );
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002")
      return NextResponse.json<ApiErrorBody>(
        { error: { code: "CONFLICT", message: "Cette valeur existe déjà (champ unique)" } },
        { status: 409 },
      );
    if (err.code === "P2025")
      return NextResponse.json<ApiErrorBody>(
        { error: { code: "NOT_FOUND", message: "Ressource introuvable" } },
        { status: 404 },
      );
  }
  console.error("[api] erreur inattendue", err);
  return NextResponse.json<ApiErrorBody>(
    { error: { code: "INTERNAL_ERROR", message: "Erreur interne du serveur" } },
    { status: 500 },
  );
}

/** Enveloppe un handler : toute erreur levée devient une réponse JSON propre. */
export function route<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    // Rendu à la requête uniquement : jamais de requête base pendant le build
    await connection();
    try {
      return await fn(...args);
    } catch (err) {
      unstable_rethrow(err); // laisse passer les signaux internes de Next.js
      return handleError(err);
    }
  };
}
