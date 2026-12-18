/**
 * Repository de User — port (interface) + adapter Prisma.
 */
import { prisma } from "./prisma";

export type UserRole = "admin" | "profissional" | "recepcao";

export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface CreateUserRecord {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface UsersRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: number): Promise<User | null>;
  create(data: CreateUserRecord): Promise<User>;
}

function toUser(row: {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: string;
}): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.passwordHash,
    role: row.role as UserRole,
  };
}

export class PrismaUsersRepository implements UsersRepository {
  async findByEmail(email: string): Promise<User | null> {
    const row = await prisma.user.findUnique({ where: { email } });
    return row ? toUser(row) : null;
  }

  async findById(id: number): Promise<User | null> {
    const row = await prisma.user.findUnique({ where: { id } });
    return row ? toUser(row) : null;
  }

  async create(data: CreateUserRecord): Promise<User> {
    const row = await prisma.user.create({ data });
    return toUser(row);
  }
}
