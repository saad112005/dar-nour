import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { ApiError, json, parseBody, route } from "@/lib/api";
import { registerSchema } from "@/lib/validation";

/** POST /api/auth/register — création de compte (rôle USER). */
export const POST = route(async (req: Request) => {
  const { name, email, password } = await parseBody(req, registerSchema);

  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) throw new ApiError(409, "EMAIL_TAKEN", "Un compte existe déjà avec cet e-mail");

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  return json({ user }, 201);
});
