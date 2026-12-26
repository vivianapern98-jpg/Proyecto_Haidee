import type { Request, Response } from "express";
import {
  iniciarSesion,
  obtenerUsuarioPorId,
  registrarUsuario,
} from "../services/auth.service.js";

export async function postRegister(req: Request, res: Response) {
  try {
    const { correo, password, cedula, nombre, apellido, telefono } =
      req.body ?? {};

    if (!correo || !password || !cedula || !nombre || !apellido) {
      res.status(400).json({
        ok: false,
        error:
          "Faltan datos obligatorios: correo, password, cedula, nombre y apellido",
      });
      return;
    }

    const result = await registrarUsuario({
      correo: String(correo),
      password: String(password),
      cedula: String(cedula),
      nombre: String(nombre),
      apellido: String(apellido),
      telefono: telefono !== undefined && telefono !== null ? String(telefono) : undefined,
    });

    if (result.conflict) {
      res.status(409).json({
        ok: false,
        error: "El correo o la cédula ya están registrados",
      });
      return;
    }

    res.status(201).json({
      ok: true,
      data: { token: result.token, usuario: result.usuario },
    });
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code;
    if (code === "P2002") {
      res.status(409).json({
        ok: false,
        error: "El correo o la cédula ya están registrados",
      });
      return;
    }
    if (code === "P2003") {
      res.status(400).json({
        ok: false,
        error: "Rol o estado por defecto no existe en la base de datos",
      });
      return;
    }
    console.error("Error en postRegister:", error);
    res.status(500).json({ ok: false, error: "Error al registrar usuario" });
  }
}

export async function postLogin(req: Request, res: Response) {
  try {
    const { correo, password } = req.body ?? {};

    if (!correo || !password) {
      res.status(400).json({
        ok: false,
        error: "Correo y contraseña son requeridos",
      });
      return;
    }

    const result = await iniciarSesion(String(correo), String(password));
    if (!result) {
      res.status(401).json({ ok: false, error: "Credenciales inválidas" });
      return;
    }

    res.json({ ok: true, data: result });
  } catch (error) {
    console.error("Error en postLogin:", error);
    res.status(500).json({ ok: false, error: "Error al iniciar sesión" });
  }
}

export async function postLogout(_req: Request, res: Response) {
  res.json({ ok: true, message: "Sesión cerrada" });
}

export async function getMe(req: Request, res: Response) {
  try {
    if (!req.user) {
      res.status(401).json({ ok: false, error: "No autenticado" });
      return;
    }

    const usuario = await obtenerUsuarioPorId(req.user.sub);
    if (!usuario) {
      res.status(404).json({ ok: false, error: "Usuario no encontrado" });
      return;
    }

    res.json({ ok: true, data: usuario });
  } catch (error) {
    console.error("Error en getMe:", error);
    res.status(500).json({ ok: false, error: "Error al obtener usuario" });
  }
}
