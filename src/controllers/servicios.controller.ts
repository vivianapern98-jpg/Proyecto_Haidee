import type { Request, Response } from "express";
import {
  actualizarServicio,
  crearServicio,
  eliminarServicio,
  listarServicios,
  obtenerServicioPorId,
} from "../services/servicios.js";

export async function getServicios(req: Request, res: Response) {
  try {
    const q = typeof req.query.q === "string" ? req.query.q : undefined;
    const servicios = await listarServicios(q);
    res.json({ ok: true, data: servicios });
  } catch (error) {
    console.error("Error en getServicios:", error);
    res.status(500).json({ ok: false, error: "Error al obtener servicios" });
  }
}

export async function getServicioById(req: Request, res: Response) {
  try {
    const id = String(req.params.id ?? "").trim();
    if (!id) {
      res.status(400).json({ ok: false, error: "ID de servicio inválido" });
      return;
    }

    const servicio = await obtenerServicioPorId(id);
    if (!servicio) {
      res.status(404).json({ ok: false, error: "Servicio no encontrado" });
      return;
    }

    res.json({ ok: true, data: servicio });
  } catch (error) {
    console.error("Error en getServicioById:", error);
    res.status(500).json({ ok: false, error: "Error al buscar el servicio" });
  }
}

export async function postServicio(req: Request, res: Response) {
  try {
    const {
      Srv_prikey,
      Svc_nombre,
      Srv_descrp,
      Srv_tiempo,
      Svr_precio,
      Srv_fky_tp,
      Srv_estado,
    } = req.body ?? {};

    const tiempoNum = Number(Srv_tiempo);
    const precioNum = Number(Svr_precio);

    if (
      !Srv_prikey ||
      !Svc_nombre ||
      !Srv_fky_tp ||
      !Srv_estado ||
      Number.isNaN(tiempoNum) ||
      tiempoNum <= 0 ||
      Number.isNaN(precioNum) ||
      precioNum < 0
    ) {
      res.status(400).json({
        ok: false,
        error:
          "Faltan datos obligatorios: Srv_prikey, Svc_nombre, Srv_tiempo, Svr_precio, Srv_fky_tp y Srv_estado",
      });
      return;
    }

    const nuevo = await crearServicio({
      Srv_prikey: String(Srv_prikey).trim(),
      Svc_nombre: String(Svc_nombre).trim(),
      Srv_descrp: Srv_descrp ? String(Srv_descrp).trim() : undefined,
      Srv_tiempo: tiempoNum,
      Svr_precio: precioNum,
      Srv_fky_tp: String(Srv_fky_tp).trim(),
      Srv_estado: String(Srv_estado).trim(),
    });

    res.status(201).json({ ok: true, data: nuevo });
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code;
    if (code === "P2002") {
      res.status(409).json({ ok: false, error: "Ya existe un servicio con ese ID (Srv_prikey)" });
      return;
    }
    if (code === "P2003") {
      res.status(400).json({ ok: false, error: "Tipo de servicio o estado inválido" });
      return;
    }
    console.error("Error en postServicio:", error);
    res.status(500).json({ ok: false, error: "Error al crear el servicio" });
  }
}

export async function putServicio(req: Request, res: Response) {
  try {
    const id = String(req.params.id ?? "").trim();
    if (!id) {
      res.status(400).json({ ok: false, error: "ID de servicio inválido" });
      return;
    }

    const {
      Svc_nombre,
      Srv_descrp,
      Srv_tiempo,
      Svr_precio,
      Srv_fky_tp,
      Srv_estado,
    } = req.body ?? {};

    const data: {
      Svc_nombre?: string;
      Srv_descrp?: string | null;
      Srv_tiempo?: number;
      Svr_precio?: number;
      Srv_fky_tp?: string;
      Srv_estado?: string;
    } = {};

    if (Svc_nombre !== undefined) {
      const nombre = String(Svc_nombre).trim();
      if (!nombre) {
        res.status(400).json({ ok: false, error: "Svc_nombre no puede estar vacío" });
        return;
      }
      data.Svc_nombre = nombre;
    }

    if (Srv_descrp !== undefined) {
      data.Srv_descrp = Srv_descrp ? String(Srv_descrp).trim() : null;
    }

    if (Srv_tiempo !== undefined) {
      const tiempoNum = Number(Srv_tiempo);
      if (Number.isNaN(tiempoNum) || tiempoNum <= 0) {
        res.status(400).json({ ok: false, error: "Srv_tiempo debe ser un número mayor a 0" });
        return;
      }
      data.Srv_tiempo = tiempoNum;
    }

    if (Svr_precio !== undefined) {
      const precioNum = Number(Svr_precio);
      if (Number.isNaN(precioNum) || precioNum < 0) {
        res.status(400).json({ ok: false, error: "Svr_precio debe ser un número mayor o igual a 0" });
        return;
      }
      data.Svr_precio = precioNum;
    }

    if (Srv_fky_tp !== undefined) {
      const tipo = String(Srv_fky_tp).trim();
      if (!tipo) {
        res.status(400).json({ ok: false, error: "Srv_fky_tp no puede estar vacío" });
        return;
      }
      data.Srv_fky_tp = tipo;
    }

    if (Srv_estado !== undefined) {
      const estado = String(Srv_estado).trim();
      if (!estado) {
        res.status(400).json({ ok: false, error: "Srv_estado no puede estar vacío" });
        return;
      }
      data.Srv_estado = estado;
    }

    if (Object.keys(data).length === 0) {
      res.status(400).json({ ok: false, error: "No se proporcionaron campos para actualizar" });
      return;
    }

    const actualizado = await actualizarServicio(id, data);
    res.json({ ok: true, data: actualizado });
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code;
    if (code === "P2025") {
      res.status(404).json({ ok: false, error: "Servicio no encontrado" });
      return;
    }
    if (code === "P2003") {
      res.status(400).json({ ok: false, error: "Tipo de servicio o estado inválido" });
      return;
    }
    console.error("Error en putServicio:", error);
    res.status(500).json({ ok: false, error: "Error al actualizar el servicio" });
  }
}

export async function deleteServicio(req: Request, res: Response) {
  try {
    const id = String(req.params.id ?? "").trim();
    if (!id) {
      res.status(400).json({ ok: false, error: "ID de servicio inválido" });
      return;
    }

    await eliminarServicio(id);
    res.status(204).send();
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code;
    if (code === "P2025") {
      res.status(404).json({ ok: false, error: "Servicio no encontrado" });
      return;
    }
    if (code === "P2003") {
      res.status(409).json({
        ok: false,
        error: "No se puede eliminar el servicio porque tiene registros asociados",
      });
      return;
    }
    console.error("Error en deleteServicio:", error);
    res.status(500).json({ ok: false, error: "Error al eliminar el servicio" });
  }
}
