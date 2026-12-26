import { prisma } from "../config/prisma.js";

export async function listarServicios(busqueda?: string) {
  const texto = busqueda?.trim();

  if (texto) {
    return prisma.servicios.findMany({
      where: {
        OR: [
          { Svc_nombre: { contains: texto, mode: "insensitive" } },
          { Srv_descrp: { contains: texto, mode: "insensitive" } },
        ],
      },
      orderBy: { Srv_prikey: "asc" },
    });
  }

  return prisma.servicios.findMany({
    orderBy: { Srv_prikey: "asc" },
  });
}

export async function obtenerServicioPorId(Srv_prikey: string) {
  return prisma.servicios.findUnique({
    where: { Srv_prikey },
  });
}

export async function crearServicio(data: {
  Srv_prikey: string;
  Svc_nombre: string;
  Srv_descrp?: string;
  Srv_tiempo: number;
  Svr_precio: number | string;
  Srv_fky_tp: string;
  Srv_estado: string;
}) {
  return prisma.servicios.create({
    data,
  });
}

export async function actualizarServicio(
  Srv_prikey: string,
  data: {
    Svc_nombre?: string;
    Srv_descrp?: string | null;
    Srv_tiempo?: number;
    Svr_precio?: number | string;
    Srv_fky_tp?: string;
    Srv_estado?: string;
  }
) {
  return prisma.servicios.update({
    where: { Srv_prikey },
    data,
  });
}

export async function eliminarServicio(Srv_prikey: string) {
  return prisma.servicios.delete({
    where: { Srv_prikey },
  });
}
