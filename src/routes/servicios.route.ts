import { Router } from "express";
import {
  deleteServicio,
  getServicioById,
  getServicios,
  postServicio,
  putServicio,
} from "../controllers/servicios.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = Router();

// Rutas públicas (catálogo)
router.get("/", getServicios);
router.get("/:id", getServicioById);

// Rutas protegidas (solo administrador)
router.post("/", requireAuth, requireRole("ROL-ADMIN"), postServicio);
router.put("/:id", requireAuth, requireRole("ROL-ADMIN"), putServicio);
router.delete("/:id", requireAuth, requireRole("ROL-ADMIN"), deleteServicio);

export default router;
