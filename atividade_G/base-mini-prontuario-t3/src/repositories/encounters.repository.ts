/**
 * Repository de Encounter — port (interface) + adapters SQLite e Prisma.
 * Único lugar do recurso Encounter que conhece o driver/ORM do banco.
 */
import { db } from "../database";
import { prisma } from "./prisma";
import type { CreateEncounterInput } from "../validation/encounters.schemas";

export interface Encounter {
  id: number;
  patientId: number;
  professionalId: number | null;
  startedAt: string;
  chiefComplaint: string;
  notes: string | null;
}

export interface EncountersRepository {
  findByPatientId(patientId: number): Promise<Encounter[]>;
  findById(id: number): Promise<Encounter | null>;
  create(
    patientId: number,
    input: CreateEncounterInput,
    professionalId?: number | null,
  ): Promise<Encounter>;
}

type EncounterRow = {
  id: number;
  patient_id: number;
  professional_id: number | null;
  started_at: string;
  chief_complaint: string;
  notes: string | null;
};

function toEncounter(row: EncounterRow): Encounter {
  return {
    id: row.id,
    patientId: row.patient_id,
    professionalId: row.professional_id,
    startedAt: row.started_at,
    chiefComplaint: row.chief_complaint,
    notes: row.notes,
  };
}

const SELECT =
  "SELECT id, patient_id, professional_id, started_at, chief_complaint, notes FROM encounters";

export class SqliteEncountersRepository implements EncountersRepository {
  async findByPatientId(patientId: number): Promise<Encounter[]> {
    const rows = db
      .prepare(`${SELECT} WHERE patient_id = ? ORDER BY started_at DESC`)
      .all(patientId) as EncounterRow[];
    return rows.map(toEncounter);
  }

  async findById(id: number): Promise<Encounter | null> {
    const row = db
      .prepare(`${SELECT} WHERE id = ?`)
      .get(id) as EncounterRow | undefined;
    return row ? toEncounter(row) : null;
  }

  async create(
    patientId: number,
    input: CreateEncounterInput,
    professionalId: number | null = null,
  ): Promise<Encounter> {
    const result = db
      .prepare(
        `INSERT INTO encounters (patient_id, professional_id, started_at, chief_complaint, notes)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(
        patientId,
        professionalId,
        input.startedAt,
        input.chiefComplaint,
        input.notes ?? null,
      );

    return (await this.findById(Number(result.lastInsertRowid)))!;
  }
}

export class PrismaEncountersRepository implements EncountersRepository {
  async findByPatientId(patientId: number): Promise<Encounter[]> {
    return prisma.encounter.findMany({
      where: { patientId },
      orderBy: { startedAt: "desc" },
    });
  }

  async findById(id: number): Promise<Encounter | null> {
    return prisma.encounter.findUnique({ where: { id } });
  }

  async create(
    patientId: number,
    input: CreateEncounterInput,
    professionalId: number | null = null,
  ): Promise<Encounter> {
    return prisma.encounter.create({
      data: {
        patientId,
        professionalId,
        startedAt: input.startedAt,
        chiefComplaint: input.chiefComplaint,
        notes: input.notes ?? null,
      },
    });
  }
}
