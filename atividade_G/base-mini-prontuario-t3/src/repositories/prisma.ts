/**
 * Instância única do PrismaClient.
 * Fica em repositories/ para respeitar a regra de que só repositories
 * conhecem o driver/ORM do banco (invariante A1 / ARQ-6).
 */
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
