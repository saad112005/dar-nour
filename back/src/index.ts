import "dotenv/config";
import app from "./app.js";

// En local : serveur sur le port 4000 (le front Next.js est sur le 3000).
// Sur Vercel : l'app exportée est servie par une Vercel Function, pas de listen.
const PORT = Number(process.env.PORT ?? 4000);
if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`Dar Nour API sur http://localhost:${PORT}`));
}

export default app;
