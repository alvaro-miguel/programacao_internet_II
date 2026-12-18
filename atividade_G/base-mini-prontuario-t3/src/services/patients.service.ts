/**
 * ============================================================
 * Service de Patient — a camada que DECIDE.
 * ------------------------------------------------------------
 * Aqui moram: regra de negócio e orquestração do repositório.
 * Nada de req/res nem SQL.
 * ============================================================
 */
import { ConflictError, NotFoundError } from "../errors/HttpError";
import {
  PrismaPatientsRepository,
  type PatientsRepository,
} from "../repositories/patients.repository";
import type { CreatePatientInput } from "../validation/patients.schemas";

const defaultRepository: PatientsRepository = new PrismaPatientsRepository();

export async function listPatients(
  repo: PatientsRepository = defaultRepository,
) {
  return repo.findAll();
}

export async function getPatientById(
  id: number,
  repo: PatientsRepository = defaultRepository,
) {
  const patient = await repo.findById(id);

  if (!patient) {
    // "Não encontrei" não é problema do servidor: é 404, não 500.
    throw new NotFoundError("Paciente não encontrado.");
  }
  return patient;
}

export async function createPatient(
  input: CreatePatientInput,
  repo: PatientsRepository = defaultRepository,
) {
  // Invariante N1: CNS único. Deixar o INSERT estourar viraria um
  // 500 mentiroso — o servidor está ótimo; o dado é que repetiu.
  const duplicate = await repo.findByNationalId(input.nationalId);

  if (duplicate) {
    throw new ConflictError("Já existe um paciente com este CNS.");
  }

  return repo.create(input);
}

export async function setPatientPhoto(
  id: number,
  photoUrl: string,
  repo: PatientsRepository = defaultRepository,
) {
  await getPatientById(id, repo); // garante o 404 antes de gravar
  return repo.updatePhoto(id, photoUrl);
}
