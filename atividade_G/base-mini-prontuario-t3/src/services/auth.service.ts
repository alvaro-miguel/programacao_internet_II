/**
 * Service de autenticação (AUTH-3 + Nível 3: refresh token com rotação).
 * Senha em texto puro JAMAIS toca o banco; JWT payload contém
 * apenas { id, name, role } — nada sensível.
 */
import { createHash, randomBytes } from "node:crypto";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { ConflictError, UnauthorizedError } from "../errors/HttpError";
import {
  PrismaRefreshTokensRepository,
  type RefreshTokensRepository,
} from "../repositories/refreshTokens.repository";
import {
  PrismaUsersRepository,
  type UsersRepository,
} from "../repositories/users.repository";
import type { LoginInput, RegisterInput } from "../validation/auth.schemas";

const defaultUsersRepo: UsersRepository = new PrismaUsersRepository();
const defaultRefreshRepo: RefreshTokensRepository =
  new PrismaRefreshTokensRepository();

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET não configurado no ambiente.");
  }
  return secret;
}

function hashToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

function signAccessToken(user: { id: number; name: string; role: string }) {
  const expiresIn = (process.env.JWT_EXPIRES_IN ??
    "15m") as jwt.SignOptions["expiresIn"];
  return jwt.sign(
    { id: user.id, name: user.name, role: user.role },
    getJwtSecret(),
    { expiresIn },
  );
}

async function issueRefreshToken(
  userId: number,
  refreshRepo: RefreshTokensRepository,
): Promise<string> {
  const rawToken = randomBytes(48).toString("hex");
  await refreshRepo.create({
    tokenHash: hashToken(rawToken),
    userId,
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  });
  return rawToken;
}

function toPublicUser(user: {
  id: number;
  name: string;
  email: string;
  role: string;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function register(
  input: RegisterInput,
  repo: UsersRepository = defaultUsersRepo,
) {
  const existing = await repo.findByEmail(input.email);
  if (existing) {
    throw new ConflictError("Já existe um usuário com este e-mail.");
  }

  const passwordHash = await argon2.hash(input.password);
  const created = await repo.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: input.role,
  });

  return toPublicUser(created);
}

export async function login(
  input: LoginInput,
  usersRepo: UsersRepository = defaultUsersRepo,
  refreshRepo: RefreshTokensRepository = defaultRefreshRepo,
) {
  const user = await usersRepo.findByEmail(input.email);
  const ok = user ? await argon2.verify(user.passwordHash, input.password) : false;

  if (!ok || !user) {
    // Nunca revelar se o erro foi no e-mail ou na senha (enumeração de usuários)
    throw new UnauthorizedError("Credenciais inválidas.");
  }

  const token = signAccessToken(user);
  const refreshToken = await issueRefreshToken(user.id, refreshRepo);

  return {
    token,
    refreshToken,
    user: toPublicUser(user),
  };
}

export async function refreshSession(
  rawRefreshToken: string,
  usersRepo: UsersRepository = defaultUsersRepo,
  refreshRepo: RefreshTokensRepository = defaultRefreshRepo,
) {
  const record = await refreshRepo.findByTokenHash(hashToken(rawRefreshToken));
  if (!record) {
    throw new UnauthorizedError("Refresh token inválido.");
  }

  // Detecção de reuso: se um token já revogado for reapresentado,
  // revogamos toda a cadeia do usuário (possível vazamento/roubo).
  if (record.revokedAt !== null) {
    await refreshRepo.revokeAllByUserId(record.userId);
    throw new UnauthorizedError("Refresh token já utilizado ou revogado.");
  }

  if (record.expiresAt.getTime() < Date.now()) {
    await refreshRepo.revokeById(record.id);
    throw new UnauthorizedError("Refresh token expirado.");
  }

  // Rotação: invalida o token atual antes de emitir o novo par.
  await refreshRepo.revokeById(record.id);

  const user = await usersRepo.findById(record.userId);
  if (!user) {
    throw new UnauthorizedError("Usuário não encontrado.");
  }

  const token = signAccessToken(user);
  const refreshToken = await issueRefreshToken(user.id, refreshRepo);

  return {
    token,
    refreshToken,
    user: toPublicUser(user),
  };
}

export async function logout(
  rawRefreshToken: string,
  refreshRepo: RefreshTokensRepository = defaultRefreshRepo,
) {
  const record = await refreshRepo.findByTokenHash(hashToken(rawRefreshToken));
  if (record && record.revokedAt === null) {
    await refreshRepo.revokeById(record.id);
  }
}

export async function getMe(
  userId: number,
  repo: UsersRepository = defaultUsersRepo,
) {
  const user = await repo.findById(userId);
  if (!user) {
    throw new UnauthorizedError("Usuário não encontrado.");
  }
  return toPublicUser(user);
}
