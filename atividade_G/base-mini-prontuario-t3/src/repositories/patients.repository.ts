/**
 * Repository de Patient — port (interface) + adapters SQLite e Prisma.
 * Único lugar do recurso Patient que conhece o driver/ORM do banco.
 */
import { db } from "../database";
import { prisma } from "./prisma";
import type { CreatePatientInput } from "../validation/patients.schemas";

export interface Patient {
  id: number;
  name: string;
  birthDate: string;
  nationalId: string;
  photoUrl: string | null;
  active: boolean;
}

export interface PatientsRepository {
  findAll(): Promise<Patient[]>;
  findById(id: number): Promise<Patient | null>;
  findByNationalId(nationalId: string): Promise<Patient | null>;
  create(input: CreatePatientInput): Promise<Patient>;
  updatePhoto(id: number, photoUrl: string): Promise<Patient>;
}

type PatientRow = {
  id: number;
  name: string;
  birth_date: string;
  national_id: string;
  photo_url: string | null;
  active: number;
};

/** Tradução banco -> domínio/API. O formato interno NUNCA vaza na resposta. */
function toPatient(row: PatientRow): Patient {
  return {
    id: row.id,
    name: row.name,
    birthDate: row.birth_date,
    nationalId: row.national_id,
    photoUrl: row.photo_url,
    active: row.active === 1,
  };
}

function toPatientFromPrisma(row: {
  id: number;
  name: string;
  birthDate: string;
  nationalId: string;
  photoUrl: string | null;
  active: number;
}): Patient {
  return {
    id: row.id,
    name: row.name,
    birthDate: row.birthDate,
    nationalId: row.nationalId,
    photoUrl: row.photoUrl,
    active: row.active === 1,
  };
}

const SELECT =
  "SELECT id, name, birth_date, national_id, photo_url, active FROM patients";

export class SqlitePatientsRepository implements PatientsRepository {
  async findAll(): Promise<Patient[]> {
    const rows = db.prepare(`${SELECT} ORDER BY name`).all() as PatientRow[];
    return rows.map(toPatient);
  }

  async findById(id: number): Promise<Patient | null> {
    const row = db
      .prepare(`${SELECT} WHERE id = ?`)
      .get(id) as PatientRow | undefined;
    return row ? toPatient(row) : null;
  }

  async findByNationalId(nationalId: string): Promise<Patient | null> {
    const row = db
      .prepare(`${SELECT} WHERE national_id = ?`)
      .get(nationalId) as PatientRow | undefined;
    return row ? toPatient(row) : null;
  }

  async create(input: CreatePatientInput): Promise<Patient> {
    const result = db
      .prepare(
        `INSERT INTO patients (name, birth_date, national_id, active)
         VALUES (?, ?, ?, 1)`,
      )
      .run(input.name, input.birthDate, input.nationalId);

    return (await this.findById(Number(result.lastInsertRowid)))!;
  }

  async updatePhoto(id: number, photoUrl: string): Promise<Patient> {
    db.prepare("UPDATE patients SET photo_url = ? WHERE id = ?").run(
      photoUrl,
      id,
    );
    return (await this.findById(id))!;
  }
}

export class PrismaPatientsRepository implements PatientsRepository {
  async findAll(): Promise<Patient[]> {
    const rows = await prisma.patient.findMany({
      orderBy: { name: "asc" },
    });
    return rows.map(toPatientFromPrisma);
  }

  async findById(id: number): Promise<Patient | null> {
    const row = await prisma.patient.findUnique({ where: { id } });
    return row ? toPatientFromPrisma(row) : null;
  }

  async findByNationalId(nationalId: string): Promise<Patient | null> {
    const row = await prisma.patient.findUnique({ where: { nationalId } });
    return row ? toPatientFromPrisma(row) : null;
  }

  async create(input: CreatePatientInput): Promise<Patient> {
    const row = await prisma.patient.create({
      data: {
        name: input.name,
        birthDate: input.birthDate,
        nationalId: input.nationalId,
        active: 1,
      },
    });
    return toPatientFromPrisma(row);
  }

  async updatePhoto(id: number, photoUrl: string): Promise<Patient> {
    const row = await prisma.patient.update({
      where: { id },
      data: { photoUrl },
    });
    return toPatientFromPrisma(row);
  }
}
