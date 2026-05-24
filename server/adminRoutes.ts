/**
 * Admin Authentication Routes
 * Rotas Express para login/logout do painel admin
 */

import { Router } from "express";
import { verifyAdminCredentials, verifyAdminToken } from "./adminAuth";

export function registerAdminRoutes(app: any) {
  const router = Router();

  // POST /api/admin/login — autentica com usuário/senha e retorna JWT
  router.post("/login", async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, error: "Usuário e senha são obrigatórios" });
    }

    const result = await verifyAdminCredentials(username, password);

    if (!result.success) {
      // Delay para dificultar brute force
      await new Promise((r) => setTimeout(r, 500));
      return res.status(401).json({ success: false, error: result.error });
    }

    return res.json({ success: true, token: result.token });
  });

  // POST /api/admin/logout — apenas retorna sucesso (token é removido no frontend)
  router.post("/logout", (_req, res) => {
    return res.json({ success: true });
  });

  // GET /api/admin/verify — verifica se token ainda é válido
  router.get("/verify", (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ valid: false });
    }

    const payload = verifyAdminToken(token);
    if (!payload) {
      return res.status(401).json({ valid: false });
    }

    return res.json({ valid: true, username: payload.username });
  });

  app.use("/api/admin", router);
}
