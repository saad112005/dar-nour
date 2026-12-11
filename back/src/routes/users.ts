import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { ApiError, validate } from "../lib/errors.js";
import { loginSchema, registerSchema } from "../lib/validation.js";

export const users = Router();

// Hash factice : on compare toujours, même si l'e-mail n'existe pas (temps de réponse constant)
const DUMMY_HASH = "$2b$10$Mud8NvEsEXAcNeIYx/CLuuy6ozPUq.AiLf01dJZgbuCOtYgNxbpG6";

/** POST /api/users — inscription (rôle USER). */
users.post("/users", async (req, res) => {
  const { name, email, password } = validate(registerSchema, req.body);
  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) throw new ApiError(409, "EMAIL_TAKEN", "Un compte existe déjà avec cet e-mail");
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  res.status(201).json({ user });
});

/**
 * POST /api/users/verify — vérifie des identifiants (appelé par Auth.js côté front).
 * Réservé au serveur front : protégé par la clé partagée INTERNAL_API_KEY.
 */
users.post("/users/verify", async (req, res) => {
  const key = process.env.INTERNAL_API_KEY;
  if (!key || req.get("x-internal-key") !== key) throw new ApiError(403, "FORBIDDEN", "Accès interne uniquement");
  const { email, password } = validate(loginSchema, req.body);
  const user = await prisma.user.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) throw new ApiError(401, "INVALID_CREDENTIALS", "E-mail ou mot de passe incorrect");
  res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});

/** GET /api/users/me — utilisateur de la session courante. */
users.get("/users/me", (req, res) => {
  if (!req.user) throw new ApiError(401, "UNAUTHORIZED", "Connexion requise");
  res.json({ user: req.user });
});
