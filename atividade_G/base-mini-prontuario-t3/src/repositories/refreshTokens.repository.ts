/**
 * Repository de RefreshToken — port (interface) + adapter Prisma.
 * Persiste apenas o hash SHA-256 do token opaco, nunca o valor bruto.
 */
import { prisma } from "./prisma";

export interface RefreshTokenRecord {
  id: number;
  tokenHash: string;
  userId: number;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

export interface RefreshTokensRepository {
  create(data: {
    tokenHash: string;
    userId: number;
    expiresAt: Date;
  }): Promise<RefreshTokenRecord>;
  findByTokenHash(tokenHash: string): Promise<RefreshTokenRecord | null>;
  revokeById(id: number): Promise<void>;
  revokeAllByUserId(userId: number): Promise<void>;
}

export class PrismaRefreshTokensRepository implements RefreshTokensRepository {
  async create(data: {
    tokenHash: string;
    userId: number;
    expiresAt: Date;
  }): Promise<RefreshTokenRecord> {
    return prisma.refreshToken.create({ data });
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshTokenRecord | null> {
    return prisma.refreshToken.findUnique({ where: { tokenHash } });
  }

  async revokeById(id: number): Promise<void> {
    await prisma.refreshToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllByUserId(userId: number): Promise<void> {
    await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
