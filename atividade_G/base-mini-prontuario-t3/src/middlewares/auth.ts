/**
 * ============================================================
 * TRILHA AUTH — o guarda na porta
 * ------------------------------------------------------------
 * Na Arquitetura Hexagonal, este arquivo é um ADAPTER DE ENTRADA:
 * o guarda fica na PORTA (middleware), nunca dentro da cozinha
 * (service). O service recebe "quem é o usuário" já resolvido.
 * ============================================================
 */
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ForbiddenError, UnauthorizedError } from "../errors/HttpError";

/** O que o token comprova sobre quem chamou. */
export type AuthenticatedUser = {
  id: number;
  name: string;
  role: "admin" | "profissional" | "recepcao";
};

// Anexamos o usuário autenticado ao Request para os controllers lerem.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

/**
 * Middleware de autenticação (QUEM é você? -> 401 se ausente/inválido).
 */
export function requireAuth(
  request: Request,
  _response: Response,
  next: NextFunction,
) {
  const header = request.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new UnauthorizedError("Token de autenticação ausente ou malformado.");
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    throw new UnauthorizedError("Token de autenticação ausente.");
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET não configurado no ambiente.");
  }

  try {
    const payload = jwt.verify(token, secret) as AuthenticatedUser;
    request.user = {
      id: payload.id,
      name: payload.name,
      role: payload.role,
    };
    next();
  } catch {
    throw new UnauthorizedError("Token inválido ou expirado.");
  }
}

/**
 * Middleware de autorização por papel (VOCÊ PODE? -> 403 se papel não autorizado).
 */
export function requireRole(...allowedRoles: AuthenticatedUser["role"][]) {
  return (request: Request, _response: Response, next: NextFunction) => {
    if (!request.user) {
      throw new UnauthorizedError("Usuário não autenticado.");
    }
    if (!allowedRoles.includes(request.user.role)) {
      throw new ForbiddenError("Você não tem permissão para acessar este recurso.");
    }
    next();
  };
}
