/**
 * Controller de Auth — traduz HTTP <-> domínio de identidade.
 */
import type { Request, Response } from "express";
import * as authService from "../services/auth.service";

export async function register(request: Request, response: Response) {
  const user = await authService.register(request.body);
  response.status(201).json(user);
}

export async function login(request: Request, response: Response) {
  const result = await authService.login(request.body);
  response.status(200).json(result);
}

export async function refresh(request: Request, response: Response) {
  const result = await authService.refreshSession(request.body.refreshToken);
  response.status(200).json(result);
}

export async function logout(request: Request, response: Response) {
  await authService.logout(request.body.refreshToken);
  response.status(204).send();
}

export async function me(request: Request, response: Response) {
  const user = await authService.getMe(request.user!.id);
  response.status(200).json(user);
}
