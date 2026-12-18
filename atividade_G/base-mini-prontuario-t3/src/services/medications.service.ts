/**
 * Service de MedicationRequest (a prescrição de um atendimento).
 */
import { ForbiddenError } from "../errors/HttpError";
import {
  PrismaMedicationsRepository,
  type MedicationsRepository,
} from "../repositories/medications.repository";
import { getEncounterById } from "./encounters.service";
import type { CreateMedicationInput } from "../validation/medications.schemas";

const defaultRepository: MedicationsRepository =
  new PrismaMedicationsRepository();

export async function listMedicationsByEncounter(
  encounterId: number,
  repo: MedicationsRepository = defaultRepository,
) {
  await getEncounterById(encounterId); // 404 se o atendimento não existe
  return repo.findByEncounterId(encounterId);
}

export async function createMedication(
  encounterId: number,
  input: CreateMedicationInput,
  professionalId: number,
  repo: MedicationsRepository = defaultRepository,
) {
  const encounter = await getEncounterById(encounterId);

  // Regra de domínio da matriz de permissões:
  // apenas o profissional que registrou o atendimento pode prescrever nele.
  if (encounter.professionalId !== professionalId) {
    throw new ForbiddenError(
      "Apenas o profissional que registrou o atendimento pode prescrever nele.",
    );
  }

  return repo.create(encounterId, input);
}
