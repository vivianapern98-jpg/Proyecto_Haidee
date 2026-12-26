// src/server.ts
import "dotenv/config";
import app from "./app.js";
import { prisma } from "./config/prisma.js";

const PORT = process.env.PORT || 3001;

async function start() {
  try {
    await prisma.$connect();
    console.log("Conectado a PostgreSQL con Prisma 7");

    app.listen(PORT, () => {
      console.log(`Servidor Express escuchando en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
  }
}

start();