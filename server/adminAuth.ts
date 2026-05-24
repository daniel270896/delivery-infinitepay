/**
 * Admin Authentication
 * Sistema de login próprio para o painel admin do site
 * Independente do Manus OAuth — funciona com usuário/senha configurados no .env
 */

import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET || "admin-secret-key";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || "";
const ADMIN_PASSWORD_PLAIN = process.env.ADMIN_PASSWORD || "admin123";

export interface AdminTokenPayload {
  role: "admin";
  username: string;
  iat?: number;
  exp?: number;
}

/**
 * Verifica credenciais do admin e retorna JWT se válido
 */
export async function verifyAdminCredentials(
  username: string,
  password: string
): Promise<{ success: boolean; token?: string; error?: string }> {
  // Verificar username
  if (username !== ADMIN_USERNAME) {
    return { success: false, error: "Credenciais inválidas" };
  }

  // Verificar senha — suporta hash bcrypt ou senha plain (para setup inicial)
  let passwordValid = false;
  if (ADMIN_PASSWORD_HASH) {
    passwordValid = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
  } else {
    // Fallback para senha plain (apenas para desenvolvimento/setup)
    passwordValid = password === ADMIN_PASSWORD_PLAIN;
  }

  if (!passwordValid) {
    return { success: false, error: "Credenciais inválidas" };
  }

  // Gerar JWT com expiração de 8 horas
  const token = jwt.sign(
    { role: "admin", username } as AdminTokenPayload,
    ADMIN_JWT_SECRET,
    { expiresIn: "8h" }
  );

  return { success: true, token };
}

/**
 * Verifica se um token JWT admin é válido
 */
export function verifyAdminToken(token: string): AdminTokenPayload | null {
  try {
    const payload = jwt.verify(token, ADMIN_JWT_SECRET) as AdminTokenPayload;
    if (payload.role !== "admin") return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Gera hash bcrypt para uma senha (utilitário para setup)
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}
