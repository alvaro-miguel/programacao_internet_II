/**
 * Repository de MedicationRequest — port (interface) + adapters SQLite e Prisma.
 * Único lugar do recurso MedicationRequest que conhece o driver/ORM do banco.
 */
import { db } from "../database";
import { prisma } from "./prisma";
import type { CreateMedicationInput } from "../validation/medications.schemas";

export interface MedicationRequest {
  id: number;
  encounterId: number;
  medication: string;
  dosage: string;
}

export interface MedicationsRepository {
  findByEncounterId(encounterId: number): Promise<MedicationRequest[]>;
  create(
    encounterId: number,
    input: CreateMedicationInput,
  ): Promise<MedicationRequest>;
}

type MedicationRow = {
  id: number;
  encounter_id: number;
  medication: string;
  dosage: string;
};

function toMedication(row: MedicationRow): MedicationRequest {
  return {
    id: row.id,
    encounterId: row.encounter_id,
    medication: row.medication,
    dosage: row.dosage,
  };
}

const SELECT =
  "SELECT id, encounter_id, medication, dosage FROM medication_requests";

export class SqliteMedicationsRepository implements MedicationsRepository {
  async findByEncounterId(encounterId: number): Promise<MedicationRequest[]> {
    const rows = db
      .prepare(`${SELECT} WHERE encounter_id = ? ORDER BY id`)
      .all(encounterId) as MedicationRow[];
    return rows.map(toMedication);
  }

  async create(
    encounterId: number,
    input: CreateMedicationInput,
  ): Promise<MedicationRequest> {
    const result = db
      .prepare(
        `INSERT INTO medication_requests (encounter_id, medication, dosage)
         VALUES (?, ?, ?)`,
      )
      .run(encounterId, input.medication, input.dosage);

    const row = db
      .prepare(`${SELECT} WHERE id = ?`)
      .get(result.lastInsertRowid) as MedicationRow;
    return toMedication(row);
  }
}

export class PrismaMedicationsRepository implements MedicationsRepository {
  async findByEncounterId(encounterId: number): Promise<MedicationRequest[]> {
    return prisma.medicationRequest.findMany({
      where: { encounterId },
      orderBy: { id: "asc" },
    });
  }

  async create(
    encounterId: number,
    input: CreateMedicationInput,
  ): Promise<MedicationRequest> {
    return prisma.medicationRequest.create({
      data: {
        encounterId,
        medication: input.medication,
        dosage: input.dosage,
      },
    });
  }
}
