import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import { connectDatabase } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import islamicRoutes from "./routes/islamic.js";

dotenv.config();

const app = express();
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    const allowed = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map(s => s.trim());
    if (!origin || allowed.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin) || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) {
      return callback(null, true);
    }
    return callback(new Error("CORS origin not allowed"));
  }
}));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 60 }), authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/islamic", islamicRoutes);

app.get("/api/health", (_req, res) => res.json({ status: "ok", app: "SAYYED ISLAMIC API" }));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

const port = process.env.PORT || 5000;

connectDatabase()
  .then(mode => {
    app.listen(port, () => console.log(`SAYYED ISLAMIC API running on http://localhost:${port} (${mode})`));
  })
  .catch(err => {
    console.error("Database initialization failed:", err.message);
    process.exit(1);
  });
