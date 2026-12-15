import { defaultClasses } from "../client/src/data/classes";
import { defaultSiteSettings } from "../client/src/data/site";

interface Env {
  DB: D1Database;
  IMAGES: R2Bucket;
  ASSETS: Fetcher;
  ADMIN_PASSWORD: string;
  ADMIN_SESSION_SECRET: string;
}
interface D1Database { prepare(query: string): { bind(...values: unknown[]): any; first<T = any>(): Promise<T | null>; run(): Promise<any> }; }
interface R2Bucket { put(key: string, value: ArrayBuffer | Uint8Array, options?: { httpMetadata?: { contentType?: string } }): Promise<any>; get(key: string): Promise<{ body: ReadableStream; httpMetadata?: { contentType?: string } } | null>; delete(key: string): Promise<void>; }
interface Fetcher { fetch(request: Request): Promise<Response>; }

const COOKIE = "penguin_admin_session";
const SESSION_SECONDS = 12 * 60 * 60;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/webp", "image/jpeg", "image/png", "image/gif", "image/avif"]);

function json(data: unknown, status = 200, headers: HeadersInit = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers } });
}
function b64url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function unb64url(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}
async function hmac(secret: string, value: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}
async function issueSession(secret: string) {
  const payload = b64url(new TextEncoder().encode(JSON.stringify({ sub: "admin", exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS })));
  const signature = b64url(await hmac(secret, payload));
  return payload + "." + signature;
}
async function validSession(request: Request, secret: string) {
  if (!secret || secret.length < 32) return false;
  const cookie = request.headers.get("Cookie") ?? "";
  const token = cookie.split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);
  if (!token) return false;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return false;
  try {
    const expected = await hmac(secret, payload);
    const actual = unb64url(signature);
    if (actual.length !== expected.length) return false;
    let mismatch = 0;
    for (let i = 0; i < expected.length; i++) mismatch |= expected[i] ^ actual[i];
    if (mismatch !== 0) return false;
    const data = JSON.parse(new TextDecoder().decode(unb64url(payload)));
    return data.sub === "admin" && Number(data.exp) > Math.floor(Date.now() / 1000);
  } catch { return false; }
}
function cookie(value: string, maxAge: number) {
  return `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
function sameOrigin(request: Request) {
  const origin = request.headers.get("Origin");
  return Boolean(origin && new URL(origin).origin === new URL(request.url).origin);
}
async function requireAdmin(request: Request, env: Env) {
  return sameOrigin(request) && await validSession(request, env.ADMIN_SESSION_SECRET);
}
async function getContent(env: Env) {
  const [classesRow, siteRow] = await Promise.all([
    env.DB.prepare("SELECT value FROM content WHERE key = ?").bind("classes").first<{ value: string }>(),
    env.DB.prepare("SELECT value FROM content WHERE key = ?").bind("site").first<{ value: string }>(),
  ]);
  let classes = defaultClasses;
  let site = defaultSiteSettings;
  try { if (classesRow?.value) classes = JSON.parse(classesRow.value); } catch {}
  try { if (siteRow?.value) site = { ...site, ...JSON.parse(siteRow.value) }; } catch {}
  return { classes, site };
}
function validateClasses(value: unknown) {
  if (!Array.isArray(value) || value.length > 200) throw new Error("수업 목록은 최대 200개까지 저장할 수 있습니다.");
  const segments = new Set(["취미", "키즈", "단체", "기념일"]);
  return value.map((item: any, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error(`${index + 1}번째 수업 형식이 올바르지 않습니다.`);
    if (!Array.isArray(item.tags) || !item.tags.length || item.tags.some((tag: unknown) => typeof tag !== "string" || !segments.has(tag))) throw new Error(`${index + 1}번째 수업 태그가 올바르지 않습니다.`);
    if (item.completedProduct !== undefined && (typeof item.completedProduct !== "string" || item.completedProduct.length > 255)) throw new Error(`${index + 1}번째 수업 완성품 항목이 올바르지 않습니다.`);
    for (const field of ["id", "title", "description", "duration", "age", "price"]) if (typeof item[field] !== "string") throw new Error(`${index + 1}번째 수업의 ${field} 값이 올바르지 않습니다.`);
    if (item.description.length > 200) throw new Error(`${index + 1}번째 수업 소개글은 200자 이하로 입력해 주세요.`);
    if (!Array.isArray(item.images) || item.images.length > 30 || item.images.some((url: unknown) => typeof url !== "string" || url.length > 2048 || !(url.startsWith("/") || url.startsWith("https://") || url.startsWith("http://")))) throw new Error(`${index + 1}번째 수업 사진 주소가 올바르지 않습니다.`);
    return item;
  });
}
async function routeApi(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  const path = url.pathname;
  if (path === "/api/health" && request.method === "GET") return json({ status: "ok" });
  if (path === "/api/content" && request.method === "GET") {
    try { return json(await getContent(env), 200, { "Cache-Control": "public, max-age=60, s-maxage=60" }); }
    catch { return json({ error: "콘텐츠를 불러오지 못했습니다." }, 500); }
  }
  if (path === "/api/admin/session" && request.method === "GET") return json({ authenticated: await validSession(request, env.ADMIN_SESSION_SECRET) });
  if (path === "/api/admin/login" && request.method === "POST") {
    if (!sameOrigin(request)) return json({ error: "요청 출처를 확인할 수 없습니다." }, 403);
    if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 16 || !env.ADMIN_SESSION_SECRET || env.ADMIN_SESSION_SECRET.length < 32) return json({ error: "관리자 로그인 환경변수가 설정되지 않았습니다." }, 503);
    const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare("DELETE FROM login_attempts WHERE window_start < ?").bind(now - 900).run();
    const record = await env.DB.prepare("SELECT attempts, window_start FROM login_attempts WHERE ip = ?").bind(ip).first<{ attempts: number; window_start: number }>();
    if (record && now - record.window_start < 900 && record.attempts >= 5) return json({ error: "로그인 시도가 너무 많습니다. 15분 후 다시 시도해 주세요." }, 429);
    let body: any;
    try { body = await request.json(); } catch { return json({ error: "요청 형식이 올바르지 않습니다." }, 400); }
    const candidate = typeof body?.password === "string" ? body.password : "";
    const [candidateHash, expectedHash] = await Promise.all([
      crypto.subtle.digest("SHA-256", new TextEncoder().encode(candidate)),
      crypto.subtle.digest("SHA-256", new TextEncoder().encode(env.ADMIN_PASSWORD)),
    ]);
    const a = new Uint8Array(candidateHash), b = new Uint8Array(expectedHash);
    let mismatch = 0; for (let i = 0; i < a.length; i++) mismatch |= a[i] ^ b[i];
    if (candidate.length > 256 || !candidate || mismatch !== 0) {
      const attempts = record && now - record.window_start < 900 ? record.attempts + 1 : 1;
      await env.DB.prepare("INSERT INTO login_attempts (ip, attempts, window_start) VALUES (?, ?, ?) ON CONFLICT(ip) DO UPDATE SET attempts = excluded.attempts, window_start = excluded.window_start").bind(ip, attempts, record && now - record.window_start < 900 ? record.window_start : now).run();
      return json({ error: "비밀번호가 올바르지 않습니다." }, 401);
    }
    await env.DB.prepare("DELETE FROM login_attempts WHERE ip = ?").bind(ip).run();
    return json({ authenticated: true }, 200, { "Set-Cookie": cookie(await issueSession(env.ADMIN_SESSION_SECRET), SESSION_SECONDS) });
  }
  if (path === "/api/admin/logout" && request.method === "POST") return json({ success: true }, 200, { "Set-Cookie": cookie("", 0) });
  if (path.startsWith("/api/admin/")) {
    if (!(await requireAdmin(request, env))) return json({ error: "관리자 로그인이 필요합니다." }, 401);
    if (path === "/api/admin/classes" && request.method === "PUT") {
      try {
        const classes = validateClasses(await request.json());
        await env.DB.prepare("INSERT INTO content (key, value, updated_at) VALUES (?, ?, unixepoch()) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").bind("classes", JSON.stringify(classes)).run();
        return json(await getContent(env));
      } catch (error) { return json({ error: error instanceof Error ? error.message : "수업 저장에 실패했습니다." }, 400); }
    }
    if (path === "/api/admin/site" && request.method === "PUT") {
      try {
        const body = await request.json();
        if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "사이트 설정 형식이 올바르지 않습니다." }, 400);
        await env.DB.prepare("INSERT INTO content (key, value, updated_at) VALUES (?, ?, unixepoch()) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").bind("site", JSON.stringify(body)).run();
        return json(await getContent(env));
      } catch { return json({ error: "사이트 설정 저장에 실패했습니다." }, 400); }
    }
    if (path === "/api/admin/delete-image" && request.method === "POST") {
      try {
        const body: any = await request.json();
        const key = typeof body?.key === "string" ? body.key : "";
        if (!key.startsWith("uploads/") || key.includes("..")) return json({ error: "삭제할 이미지 경로가 올바르지 않습니다." }, 400);
        const [classesRow, siteRow] = await Promise.all([
          env.DB.prepare("SELECT value FROM content WHERE key = ?").bind("classes").first<{ value: string }>(),
          env.DB.prepare("SELECT value FROM content WHERE key = ?").bind("site").first<{ value: string }>(),
        ]);
        const classes = classesRow?.value ? JSON.parse(classesRow.value) : defaultClasses;
        const site = siteRow?.value ? JSON.parse(siteRow.value) : defaultSiteSettings;
        const targetUrl = `/media/${key}`;
        const inUse = (Array.isArray(classes) && classes.some((item: any) => Array.isArray(item.images) && item.images.includes(targetUrl))) ||
          (Array.isArray(site?.rentalImages) && site.rentalImages.includes(targetUrl));
        if (inUse) return json({ error: "다른 곳에서 사용 중인 사진입니다. 먼저 연결을 해제하고 저장해 주세요." }, 409);
        await env.IMAGES.delete(key);
        return json({ success: true });
      } catch { return json({ error: "R2 사진 삭제에 실패했습니다." }, 500); }
    }
    if (path === "/api/admin/upload-image" && request.method === "POST") {
      try {
        const body: any = await request.json();
        const mime = typeof body?.contentType === "string" ? body.contentType.toLowerCase() : "";
        const encoded = typeof body?.data === "string" ? body.data.split(",", 2).pop() ?? "" : "";
        if (!IMAGE_TYPES.has(mime) || !encoded || encoded.length > Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 16) return json({ error: "이미지 형식 또는 크기가 올바르지 않습니다." }, 400);
        const binary = atob(encoded);
        if (!binary.length || binary.length > MAX_IMAGE_BYTES) return json({ error: "이미지는 8MB 이하만 업로드할 수 있습니다." }, 413);
        const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
        const extension = mime === "image/jpeg" ? "jpg" : mime.split("/")[1];
        const key = `uploads/${crypto.randomUUID()}.${extension}`;
        await env.IMAGES.put(key, bytes, { httpMetadata: { contentType: mime } });
        return json({ url: `/media/${key}` });
      } catch { return json({ error: "사진 업로드에 실패했습니다." }, 500); }
    }
    return json({ error: "요청한 관리자 기능을 찾을 수 없습니다." }, 404);
  }
  return null;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/media/") && request.method === "GET") {
      const key = decodeURIComponent(url.pathname.slice("/media/".length));
      if (!key || key.includes("..") || key.startsWith("/")) return new Response("Not found", { status: 404 });
      const object = await env.IMAGES.get(key);
      if (!object) return new Response("Not found", { status: 404 });
      return new Response(object.body, { headers: { "Content-Type": object.httpMetadata?.contentType ?? "application/octet-stream", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
    }
    const api = await routeApi(request, env);
    if (api) return api;
    return env.ASSETS.fetch(request);
  },
};
