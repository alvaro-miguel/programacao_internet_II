/**
 * Service de Encounter.
 *
 * TODO AUTH-8 — (parte NÃO guiada) quando `professional_id`
 * existir em encounters, `createEncounter` passa a registrar
 * QUEM registrou — e nasce aqui a regra de domínio da matriz
 * de permissões que middleware nenhum resolve sozinho.
 */
import { NotFoundError } from "../errors/HttpError";
import {
  PrismaEncountersRepository,
  type EncountersRepository,
} from "../repositories/encounters.repository";
import { getPatientById } from "./patients.service";
import type { CreateEncounterInput } from "../validation/encounters.schemas";

const defaultRepository: EncountersRepository = new PrismaEncountersRepository();

export async function listEncountersByPatient(
  patientId: number,
  repo: EncountersRepository = defaultRepository,
) {
  await getPatientById(patientId); // 404 se o paciente não existe
  return repo.findByPatientId(patientId);
}

export async function getEncounterById(
  id: number,
  repo: EncountersRepository = defaultRepository,
) {
  const encounter = await repo.findById(id);
  if (!encounter) {
    throw new NotFoundError("Atendimento não encontrado.");
  }
  return encounter;
}

export async function createEncounter(
  patientId: number,
  input: CreateEncounterInput,
  professionalId: number | null = null,
  repo: EncountersRepository = defaultRepository,
) {
  await getPatientById(patientId);
  return repo.create(patientId, input, professionalId);
}
