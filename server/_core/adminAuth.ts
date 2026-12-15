import { createHash, timingSafeEqual } from "node:crypto";
import type { Express, Request, Response } from "express";
import { SignJWT, jwtVerify } from "jose";

const COOKIE_NAME = "penguin_admin_session";
const SESSION_SECONDS = 60 * 60 * 12;
const ISSUER = "penguin-kitchen";
const AUDIENCE = "penguin-kitchen-admin";
const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function sessionKey(): Uint8Array {
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  if (secret.length < 32) throw new Error("ADMIN_SESSION_SECRET must contain at least 32 characters");
  return new TextEncoder().encode(secret);
}

function passwordMatches(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  if (expected.length < 16 || candidate.length > 256) return false;
  const candidateHash = createHash("sha256").update(candidate, "utf8").digest();
  const expectedHash = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(candidateHash, expectedHash);
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_SECONDS * 1000,
  };
}

function clientKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || "unknown";
}

function hasSameOrigin(req: Request): boolean {
  const origin = req.get("origin");
  const host = req.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).origin === `${req.protocol}://${host}`;
  } catch {
    return false;
  }
}

function checkRateLimit(req: Request, res: Response): boolean {
  const now = Date.now();
  const key = clientKey(req);
  const current = failedAttempts.get(key);
  if (current && current.resetAt > now && current.count >= MAX_FAILED_ATTEMPTS) {
    res.setHeader("Retry-After", String(Math.ceil((current.resetAt - now) / 1000)));
    res.status(429).json({ error: "로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요." });
    return false;
  }
  if (!current || current.resetAt <= now) failedAttempts.set(key, { count: 0, resetAt: now + WINDOW_MS });
  return true;
}

function recordFailure(req: Request) {
  const key = clientKey(req);
  const now = Date.now();
  const current = failedAttempts.get(key);
  if (!current || current.resetAt <= now) failedAttempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  else current.count += 1;

  if (failedAttempts.size > 5000) {
    for (const [entryKey, entry] of failedAttempts) {
      if (entry.resetAt <= now) failedAttempts.delete(entryKey);
    }
  }
}

function readCookie(req: Request): string | undefined {
  const header = req.headers.cookie ?? "";
  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() === COOKIE_NAME) {
      return decodeURIComponent(part.slice(separator + 1).trim());
    }
  }
  return undefined;
}

export async function isAdminRequest(req: Request): Promise<boolean> {
  try {
    const token = readCookie(req);
    if (!token) return false;
    const { payload } = await jwtVerify(token, sessionKey(), {
      algorithms: ["HS256"],
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    return payload.sub === "admin" && payload.role === "admin";
  } catch {
    return false;
  }
}

export async function requireAdmin(req: Request, res: Response): Promise<boolean> {
  if (!hasSameOrigin(req)) {
    res.status(403).json({ error: "요청 출처를 확인할 수 없습니다." });
    return false;
  }
  if (await isAdminRequest(req)) return true;
  res.status(401).json({ error: "관리자 로그인이 필요합니다." });
  return false;
}

export function registerAdminAuthRoutes(app: Express) {
  app.post("/api/admin/login", async (req, res) => {
    if (!hasSameOrigin(req)) {
      res.status(403).json({ error: "요청 출처를 확인할 수 없습니다." });
      return;
    }
    if (!checkRateLimit(req, res)) return;

    const password = req.body?.password;
    if (typeof password !== "string" || !passwordMatches(password)) {
      recordFailure(req);
      res.status(401).json({ error: "비밀번호가 올바르지 않습니다." });
      return;
    }

    try {
      const token = await new SignJWT({ role: "admin" })
        .setProtectedHeader({ alg: "HS256", typ: "JWT" })
        .setSubject("admin")
        .setIssuer(ISSUER)
        .setAudience(AUDIENCE)
        .setIssuedAt()
        .setExpirationTime(`${SESSION_SECONDS}s`)
        .sign(sessionKey());

      failedAttempts.delete(clientKey(req));
      res.cookie(COOKIE_NAME, token, cookieOptions());
      res.json({ authenticated: true });
    } catch (error) {
      console.error("[AdminAuth] Login configuration error:", error instanceof Error ? error.message : "unknown error");
      res.status(503).json({ error: "관리자 로그인 설정이 아직 완료되지 않았습니다." });
    }
  });

  app.get("/api/admin/session", async (req, res) => {
    res.json({ authenticated: await isAdminRequest(req) });
  });

  app.post("/api/admin/logout", (_req, res) => {
    res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: 0 });
    res.json({ success: true });
  });
}
