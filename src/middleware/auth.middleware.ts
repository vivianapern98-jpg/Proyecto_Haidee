import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export interface AuthPayload {
  sub: string;       // ID del usuario (PK en tu tabla)
  rol: string;       // ej. "admin" | "barbero" | "cliente"
  correo?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret-cambiar-en-prod";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ ok: false, error: "Token no proporcionado" });
    return;
  }

  const token = header.slice(7).trim();
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ ok: false, error: "Token inválido o expirado" });
  }
}

export function requireRole(...rolesPermitidos: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ ok: false, error: "No autenticado" });
      return;
    }
    if (!rolesPermitidos.includes(req.user.rol)) {
      res.status(403).json({ ok: false, error: "Sin permisos para esta acción" });
      return;
    }
    next();
  };
}
