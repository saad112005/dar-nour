import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { readSession } from "./lib/auth.js";
import { errorHandler, notFoundHandler } from "./lib/errors.js";
import { catalog } from "./routes/catalog.js";
import { users } from "./routes/users.js";
import { cart } from "./routes/cart.js";
import { orders } from "./routes/orders.js";
import { admin } from "./routes/admin.js";

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: (process.env.FRONT_URL ?? "http://localhost:3000").split(","),
    credentials: true,
  }),
);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use(readSession);

// Anti force brute sur l'inscription et la vérification des mots de passe
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-8", legacyHeaders: false });
app.use("/api/users", authLimiter);

app.get("/", (_req, res) => {
  res.json({ name: "Dar Nour API", status: "ok", docs: "https://github.com/saad112005/dar-nour#api-rest" });
});
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", catalog);
app.use("/api", users);
app.use("/api", cart);
app.use("/api", orders);
app.use("/api/admin", admin);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
