/**
 * Rotas de autenticação (AUTH-3 + Nível 3: refresh e logout).
 */
import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import {
  loginSchema,
  refreshTokenSchema,
  registerSchema,
} from "../validation/auth.schemas";

export const authRouter = Router();

authRouter.post("/register", validate(registerSchema), authController.register);
authRouter.post("/login", validate(loginSchema), authController.login);
authRouter.post("/refresh", validate(refreshTokenSchema), authController.refresh);
authRouter.post("/logout", validate(refreshTokenSchema), authController.logout);
authRouter.get("/me", requireAuth, authController.me);
