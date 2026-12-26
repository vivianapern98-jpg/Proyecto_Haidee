import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";
import crypto from "node:crypto";

const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret-cambiar-en-prod";
const JWT_EXPIRES_IN = "8h";

const DEFAULT_ROLE_FK = process.env.DEFAULT_USER_ROLE_FK ?? "ROL-CLIENT";
const DEFAULT_ESTADO_FK = process.env.DEFAULT_USER_ESTADO_FK ?? "EST-ACT";

const isBcryptHash = (value: string) => /^\$2[aby]\$\d{2}\$/.test(value);

export async function registrarUsuario(input: {
  correo: string;
  password: string;
  cedula: string;
  nombre: string;
  apellido: string;
  telefono?: string;
  rolFk?: string;
  estadoFk?: string;
}) {
  const correoNormalizado = input.correo.trim().toLowerCase();
  const cedulaLimpia = input.cedula.trim();

  const existente = await prisma.usuarios.findFirst({
    where: {
      OR: [{ Usu_correo: correoNormalizado }, { Usu_cedula: cedulaLimpia }],
    },
  });

  if (existente) {
    return { conflict: true as const };
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const id = `USR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  const creado = await prisma.usuarios.create({
    data: {
      Usu_prikey: id,
      Usu_rolefk: input.rolFk ?? DEFAULT_ROLE_FK,
      Usu_estado: input.estadoFk ?? DEFAULT_ESTADO_FK,
      Usu_cedula: cedulaLimpia,
      Usu_nombre: input.nombre.trim(),
      Usuapellid: input.apellido.trim(),
      Usu_tlfono: input.telefono?.trim() || null,
      Usu_correo: correoNormalizado,
      Usu_passwd: passwordHash,
    },
    select: {
      Usu_prikey: true,
      Usu_rolefk: true,
      Usu_estado: true,
      Usu_cedula: true,
      Usu_nombre: true,
      Usuapellid: true,
      Usu_correo: true,
    },
  });

  const token = jwt.sign(
    {
      sub: creado.Usu_prikey,
      rol: creado.Usu_rolefk,
      correo: creado.Usu_correo ?? correoNormalizado,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return { conflict: false as const, token, usuario: creado };
}

export async function iniciarSesion(correo: string, password: string) {
  const correoNormalizado = correo.trim().toLowerCase();

  const usuario = await prisma.usuarios.findFirst({
    where: { Usu_correo: correoNormalizado },
  });

  if (!usuario) {
    return null;
  }

  const storedPassword = usuario.Usu_passwd ?? "";
  let valida = false;

  if (isBcryptHash(storedPassword)) {
    valida = await bcrypt.compare(password, storedPassword);
  } else {
    // Compatibilidad temporal con filas seed sin hash; migra a bcrypt al entrar
    valida = password === storedPassword;
    if (valida) {
      const nuevoHash = await bcrypt.hash(password, 10);
      await prisma.usuarios.update({
        where: { Usu_prikey: usuario.Usu_prikey },
        data: { Usu_passwd: nuevoHash },
      });
    }
  }

  if (!valida) {
    return null;
  }

  await prisma.usuarios.update({
    where: { Usu_prikey: usuario.Usu_prikey },
    data: { Usu_logins: new Date() },
  });

  const payload = {
    sub: usuario.Usu_prikey,
    rol: usuario.Usu_rolefk,
    correo: usuario.Usu_correo ?? correoNormalizado,
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

  return {
    token,
    usuario: {
      ...payload,
      nombre: usuario.Usu_nombre,
      apellido: usuario.Usuapellid,
      estado: usuario.Usu_estado,
    },
  };
}

export async function obtenerUsuarioPorId(Usu_prikey: string) {
  return prisma.usuarios.findUnique({
    where: { Usu_prikey },
    select: {
      Usu_prikey: true,
      Usu_rolefk: true,
      Usu_estado: true,
      Usu_cedula: true,
      Usu_nombre: true,
      Usuapellid: true,
      Usu_tlfono: true,
      Usu_correo: true,
      Usu_creado: true,
      Usu_logins: true,
    },
  });
}
