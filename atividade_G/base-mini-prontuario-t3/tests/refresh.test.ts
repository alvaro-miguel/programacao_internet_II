/**
 * Testes do Nível 3 (Caminho A) — Refresh token com rotação,
 * detecção de reuso e revogação no logout.
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { startServer, jsonRequest } from "./helpers";

let base = "";
let server: Server;
let api: ReturnType<typeof jsonRequest>;

before(async () => {
  ({ base, server } = await startServer());
  api = jsonRequest(base);
});

after(() => server.close());

test("Nível 3: refresh rotaciona o token, detecta reuso e logout revoga", async () => {
  const creds = {
    name: "Dr. Refresh",
    email: `refresh.${Date.now()}@teste.local`,
    password: "senha-forte-de-teste",
    role: "profissional",
  };

  const regRes = await api("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(creds),
  });
  assert.equal(regRes.status, 201);

  const loginRes = await api("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: creds.email, password: creds.password }),
  });
  assert.equal(loginRes.status, 200);
  const { token: access1, refreshToken: refresh1 } = (await loginRes.json()) as {
    token: string;
    refreshToken: string;
  };
  assert.ok(access1);
  assert.ok(refresh1);

  // 1. Rotação: /refresh devolve novo par e invalida refresh1
  const refreshRes = await api("/api/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken: refresh1 }),
  });
  assert.equal(refreshRes.status, 200);
  const { token: access2, refreshToken: refresh2 } = (await refreshRes.json()) as {
    token: string;
    refreshToken: string;
  };
  assert.ok(access2);
  assert.ok(refresh2);
  assert.notEqual(refresh2, refresh1);

  // 2. Detecção de reuso: reapresentar refresh1 falha (401) E revoga refresh2
  const reuseRes = await api("/api/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken: refresh1 }),
  });
  assert.equal(reuseRes.status, 401);

  const compromisedRes = await api("/api/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken: refresh2 }),
  });
  assert.equal(compromisedRes.status, 401);

  // 3. Novo login + logout revoga o refresh token
  const login2Res = await api("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: creds.email, password: creds.password }),
  });
  assert.equal(login2Res.status, 200);
  const { refreshToken: refresh3 } = (await login2Res.json()) as {
    refreshToken: string;
  };

  const logoutRes = await api("/api/auth/logout", {
    method: "POST",
    body: JSON.stringify({ refreshToken: refresh3 }),
  });
  assert.equal(logoutRes.status, 204);

  const afterLogoutRes = await api("/api/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken: refresh3 }),
  });
  assert.equal(afterLogoutRes.status, 401);
});
