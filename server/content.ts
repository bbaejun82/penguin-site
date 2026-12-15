import type { Express, Response } from "express";
import { eq, asc } from "drizzle-orm";
import { defaultClasses, type ClassItem, type ClassSegment } from "../client/src/data/classes";
import { defaultSiteSettings, type SiteSettings } from "../client/src/data/site";
import { bakeClasses, bakeSiteContent } from "../drizzle/schema";
import { getDb } from "./db";
import { requireAdmin } from "./_core/adminAuth";
import { storagePutPublic } from "./storage";

const allowedSegments = new Set<ClassSegment>(["취미", "키즈", "단체", "기념일"]);
const allowedImageTypes = new Set(["image/webp", "image/jpeg", "image/png", "image/gif", "image/avif"]);
const maxUploadBytes = 8 * 1024 * 1024;
const adminError = (res: Response, status: number, message: string) => res.status(status).json({ error: message });

class ContentValidationError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readText(value: unknown, field: string, maxLength: number, required = false): string {
  if (typeof value !== "string") throw new ContentValidationError(`${field}은(는) 문자열이어야 합니다.`);
  const text = value.trim();
  if (text.length > maxLength) throw new ContentValidationError(`${field}은(는) ${maxLength}자 이하로 입력해 주세요.`);
  if (required && !text) throw new ContentValidationError(`${field}은(는) 필수입니다.`);
  return text;
}

function isSafeImageUrl(value: string): boolean {
  return value.startsWith("/") || /^https?:\/\//i.test(value);
}

function readImageUrls(value: unknown, field: string): string[] {
  if (!Array.isArray(value) || value.length > 30) throw new ContentValidationError(`${field}은(는) 이미지 주소 배열이어야 하며 최대 30장까지 가능합니다.`);
  return value.map((item) => {
    const url = readText(item, `${field} 이미지 주소`, 2048, true);
    if (!isSafeImageUrl(url)) throw new ContentValidationError(`${field} 이미지 주소는 http(s) 또는 사이트 경로만 사용할 수 있습니다.`);
    return url;
  });
}

function readProcesses(value: unknown, field: string): string[] {
  if (!Array.isArray(value) || value.length > 20) throw new ContentValidationError(`${field} 공정은 최대 20개까지 선택할 수 있습니다.`);
  return [...new Set(value.map((item) => readText(item, `${field} 공정`, 80, true)))];
}

function validateClasses(value: unknown): ClassItem[] {
  if (!Array.isArray(value) || value.length > 200) throw new ContentValidationError("수업 목록은 배열이며 최대 200개까지 저장할 수 있습니다.");
  return value.map((entry, index) => {
    if (!isRecord(entry)) throw new ContentValidationError(`${index + 1}번째 수업 형식이 올바르지 않습니다.`);
    const tagsValue = entry.tags;
    if (!Array.isArray(tagsValue) || tagsValue.length === 0 || tagsValue.length > allowedSegments.size || tagsValue.some((tag) => typeof tag !== "string" || !allowedSegments.has(tag as ClassSegment))) {
      throw new ContentValidationError(`${index + 1}번째 수업의 태그를 취미·키즈·단체·기념일 중에서 선택해 주세요.`);
    }
    const tags = [...new Set(tagsValue as ClassSegment[])];
    const badge = entry.badge === "추천" || entry.badge === "인기" ? entry.badge : undefined;
    if (entry.badge !== undefined && entry.badge !== "" && !badge) throw new ContentValidationError(`${index + 1}번째 수업의 뱃지가 올바르지 않습니다.`);
    return {
      id: readText(entry.id, `${index + 1}번째 수업 ID`, 128, true),
      title: readText(entry.title, `${index + 1}번째 수업명`, 255, true),
      subtitle: readText(entry.subtitle ?? "", `${index + 1}번째 소제목`, 255),
      tags,
      description: readText(entry.description, `${index + 1}번째 소개`, 200, true),
      duration: readText(entry.duration, `${index + 1}번째 소요 시간`, 128, true),
      completedProduct: readText(entry.completedProduct ?? "", `${index + 1}번째 완성품`, 255),
      age: readText(entry.age, `${index + 1}번째 권장 연령`, 128, true),
      processes: readProcesses(entry.processes ?? [], `${index + 1}번째 수업`),
      price: readText(entry.price, `${index + 1}번째 가격`, 128, true),
      images: readImageUrls(entry.images, `${index + 1}번째 수업`),
      ...(badge ? { badge } : {}),
    };
  });
}

const siteTextLimits: Record<Exclude<keyof SiteSettings, "processes" | "rentalImages" | "rentalDurations" | "locationImages" | "rentalEquipment">, number> = {
  brandKo: 80, brandEn: 120, brandLogo: 2048, menuEyebrow: 160, menuTitle: 160, menuIntro: 500,
  rentalEyebrow: 160, rentalTitle: 160, rentalIntro: 500, rentalDescription: 4000,
  rentalEquipmentEyebrow: 160, rentalEquipmentTitle: 160, rentalEquipmentIntro: 500, menuFooterCopy: 500, rentalFooterCopy: 500,
  locationEyebrow: 160, locationVisitEyebrow: 160, locationVisitTitle: 300, parkingInfo: 1000, locationTitle: 160, locationIntro: 500, address: 500, hours: 500, contact: 500, mapNote: 1000, mapEmbedUrl: 2048,
  kakaoChannelUrl: 2048, inquiryMessageTemplate: 2000, phone: 80, sms: 80, businessNumber: 120,
};

function validateSite(value: unknown): SiteSettings {
  const input = isRecord(value) ? value : {};
  const site = {} as SiteSettings;
  for (const key of Object.keys(siteTextLimits) as Array<Exclude<keyof SiteSettings, "processes">>) {
    if (key === "rentalImages" || key === "rentalDurations" || key === "locationImages") continue;
    site[key] = readText(input[key] ?? defaultSiteSettings[key], key, siteTextLimits[key]);
  }
  site.rentalImages = input.rentalImages === undefined ? defaultSiteSettings.rentalImages : readImageUrls(input.rentalImages, "공방 사진");
  site.locationImages = input.locationImages === undefined ? defaultSiteSettings.locationImages : readImageUrls(input.locationImages, "위치 안내 사진");\n  const equipment = input.rentalEquipment === undefined ? defaultSiteSettings.rentalEquipment : input.rentalEquipment;\n  if (!Array.isArray(equipment) || equipment.length > 2000) throw new ContentValidationError("보유 물품은 최대 2,000개까지 등록할 수 있습니다.");\n  site.rentalEquipment = equipment.map((item, index) => {\n    if (!isRecord(item)) throw new ContentValidationError(`${index + 1}번째 보유 물품 형식이 올바르지 않습니다.`);\n    const name = readText(item.name, `${index + 1}번째 품목명`, 120, true);\n    const size = readText(item.size ?? "", `${index + 1}번째 사이즈`, 120);\n    const quantity = readText(item.quantity, `${index + 1}번째 수량`, 8, true);\n    if (!/^\\d+$/.test(quantity) || Number(quantity) > 999999) throw new ContentValidationError(`${index + 1}번째 수량은 0 이상의 정수로 입력해 주세요.`);\n    return { name, size, quantity };\n  });
  if (site.rentalImages.some((url) => url.length > 2048) || site.locationImages.some((url) => url.length > 2048)) throw new ContentValidationError("사진 주소가 너무 깁니다.");
  const durations = input.rentalDurations === undefined ? defaultSiteSettings.rentalDurations : input.rentalDurations;
  if (!Array.isArray(durations) || durations.length > 10) throw new ContentValidationError("대여 시간 목록은 최대 10개까지 가능합니다.");
  site.rentalDurations = durations.map((item) => readText(item, "대여 시간", 64, true));
  const processes = input.processes === undefined ? defaultSiteSettings.processes : input.processes;
  site.processes = readProcesses(processes, "관리자 공정 목록");
  return site;
}

function parseArray(value: string | null | undefined): string[] {
  try { const parsed = JSON.parse(value ?? "[]"); return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : []; } catch { return []; }
}

function parseObject<T extends object>(value: string | null | undefined, fallback: T): T {
  try { const parsed = JSON.parse(value ?? "{}"); return parsed && typeof parsed === "object" ? { ...fallback, ...parsed } as T : fallback; } catch { return fallback; }
}

export async function readContent() {
  const db = await getDb();
  if (!db) return { classes: defaultClasses, site: defaultSiteSettings };
  const [classRows, siteRows] = await Promise.all([
    db.select().from(bakeClasses).orderBy(asc(bakeClasses.sortOrder)),
    db.select().from(bakeSiteContent).where(eq(bakeSiteContent.id, 1)).limit(1),
  ]);
  const classes = classRows.length ? classRows.map((row) => ({ id: row.id, title: row.title, subtitle: row.subtitle ?? "", tags: parseArray(row.tags) as ClassItem["tags"], description: row.description, duration: row.duration, age: row.age, processes: parseArray(row.processes).length ? parseArray(row.processes) : (defaultClasses.find((item) => item.id === row.id)?.processes ?? []), price: row.price, images: parseArray(row.images), badge: row.badge === "추천" || row.badge === "인기" ? row.badge : undefined })) : defaultClasses;
  const site = siteRows[0] ? parseObject(siteRows[0].data, defaultSiteSettings) : defaultSiteSettings;
  return { classes, site };
}

async function saveClasses(value: unknown) {
  const db = await getDb();
  if (!db) throw new Error("데이터베이스가 연결되지 않았습니다.");
  const items = validateClasses(value);
  await db.delete(bakeClasses).execute();
  if (items.length) await db.insert(bakeClasses).values(items.map((item, index) => ({ id: item.id, title: item.title, subtitle: item.subtitle ?? "", tags: JSON.stringify(item.tags), description: item.description, duration: item.duration, age: item.age, processes: JSON.stringify(item.processes), price: item.price, images: JSON.stringify(item.images), badge: item.badge ?? null, sortOrder: index }))).execute();
}

async function saveSite(value: unknown) {
  const db = await getDb();
  if (!db) throw new Error("데이터베이스가 연결되지 않았습니다.");
  const site = validateSite(value);
  await db.insert(bakeSiteContent).values({ id: 1, data: JSON.stringify(site) }).onDuplicateKeyUpdate({ set: { data: JSON.stringify(site) } }).execute();
}

export function registerContentRoutes(app: Express) {
  app.get("/api/content", async (_req, res) => { try { res.json(await readContent()); } catch (error) { console.error("[Content] read failed", error); res.status(500).json({ error: "콘텐츠를 불러오지 못했습니다." }); } });
  app.put("/api/admin/classes", async (req, res) => { if (!(await requireAdmin(req, res))) return; try { await saveClasses(req.body); res.json(await readContent()); } catch (error) { if (error instanceof ContentValidationError) return adminError(res, 400, error.message); console.error("[Content] classes save failed", error); res.status(500).json({ error: "수업 저장에 실패했습니다." }); } });
  app.put("/api/admin/site", async (req, res) => { if (!(await requireAdmin(req, res))) return; try { await saveSite(req.body); res.json(await readContent()); } catch (error) { if (error instanceof ContentValidationError) return adminError(res, 400, error.message); console.error("[Content] site save failed", error); res.status(500).json({ error: "사이트 설정 저장에 실패했습니다." }); } });
  app.post("/api/admin/upload-image", async (req, res) => {
    if (!(await requireAdmin(req, res))) return;
    try {
      const { data, fileName, contentType } = req.body ?? {};
      if (typeof data !== "string" || typeof fileName !== "string" || typeof contentType !== "string") return adminError(res, 400, "이미지 데이터, 파일명, MIME type이 필요합니다.");
      const mime = contentType.toLowerCase();
      if (!allowedImageTypes.has(mime)) return adminError(res, 415, "WebP, JPEG, PNG, GIF, AVIF 이미지만 업로드할 수 있습니다.");
      const base64 = data.includes(",") ? data.split(",", 2)[1] : data;
      if (!base64 || !/^[A-Za-z0-9+/=\s]+$/.test(base64)) return adminError(res, 400, "이미지 데이터 형식이 올바르지 않습니다.");
      const buffer = Buffer.from(base64, "base64");
      if (!buffer.length || buffer.length > maxUploadBytes) return adminError(res, 413, "압축된 이미지 1장은 8MB 이하만 업로드할 수 있습니다.");
      const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-100) || "image.webp";
      const result = await storagePutPublic(`penguin-kitchen/${Date.now()}-${safeName}`, buffer, mime);
      res.json({ url: result.url });
    } catch (error) { console.error("[Content] image upload failed", error); res.status(500).json({ error: "이미지 업로드에 실패했습니다." }); }
  });
}
