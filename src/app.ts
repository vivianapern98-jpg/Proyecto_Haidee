import express from "express";
import cors from "cors";
import serviciosRoutes from "./routes/servicios.route.js";
import authRoutes from "./routes/auth.routes.js"

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "haidee-api" });
});

app.use("/api/servicios", serviciosRoutes);
app.use("/api/auth", authRoutes)

export default app;
 