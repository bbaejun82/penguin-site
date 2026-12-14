import { startLogin } from "@/const";
import type { ClassItem } from "./classes";
import type { SiteSettings } from "./site";

export type ContentPayload = { classes: ClassItem[]; site: SiteSettings };

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { credentials: "include", ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) } });
  if (response.status === 401) { try { startLogin(); } catch { /* local preview can still show the form */ } throw new Error("관리자 로그인이 필요합니다."); }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "서버 요청에 실패했습니다.");
  return body as T;
}

export function fetchContent() { return request<ContentPayload>("/api/content"); }
export function saveRemoteClasses(classes: ClassItem[]) { return request<ContentPayload>("/api/admin/classes", { method: "PUT", body: JSON.stringify(classes) }); }
export function saveRemoteSite(site: SiteSettings) { return request<ContentPayload>("/api/admin/site", { method: "PUT", body: JSON.stringify(site) }); }
export function uploadRemoteImage(data: string, fileName = "image.webp", contentType = "image/webp") { return request<{ url: string }>("/api/admin/upload-image", { method: "POST", body: JSON.stringify({ data, fileName, contentType }) }); }
