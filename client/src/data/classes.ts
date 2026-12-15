export type ClassSegment = "취미" | "키즈" | "단체" | "기념일";

export type ClassItem = {
  id: string;
  title: string;
  subtitle?: string;
  tags: ClassSegment[];
  description: string;
  duration: string;
  completedProduct?: string;
  age: string;
  processes: string[];
  price: string;
  images: string[];
  badge?: "추천" | "인기";
};

const imageBase = "/manus-storage/public/async-images/I4EMbTip98eikA3BgBNczC";

export const defaultClasses: ClassItem[] = [
  { id: "madeleine", title: "퇴근 후 마들렌", subtitle: "마들렌 3종 · 초코, 레몬, 얼그레이", tags: ["취미"], description: "레몬 제스트와 발효 버터로 겉은 바삭하고 속은 촉촉한 마들렌을 구워요.", duration: "2시간 30분", age: "15세 이상", processes: ["반죽", "팬닝", "굽기", "데코"], price: "78,000원", images: [`${imageBase}/image-2.webp`, `${imageBase}/image-4.webp`, `${imageBase}/image-1.webp`] },
  { id: "sourdough", title: "시그니처 사워도우", subtitle: "르방부터 굽기까지", tags: ["취미"], description: "나만의 르방을 만들고, 매일의 온도에 맞춰 천천히 빵을 완성해요.", duration: "3주 · 2회", age: "15세 이상", processes: ["르방 만들기", "반죽", "성형", "굽기"], price: "248,000원", images: [`${imageBase}/image-3.webp`, `${imageBase}/image-1.webp`, `${imageBase}/image-2.webp`] },
  { id: "tart", title: "계절 과일 타르트", subtitle: "제철 과일 · 바닐라 크림", tags: ["취미", "기념일"], description: "바삭한 사블레 타르트 위에 제철 과일과 가벼운 크림을 올려요.", duration: "3시간", age: "15세 이상", processes: ["반죽", "성형", "굽기", "크림", "데코"], price: "96,000원", images: [`${imageBase}/image-4.webp`, `${imageBase}/image-2.webp`, `${imageBase}/image-3.webp`] },
  { id: "sable", title: "프렌치 버터 사블레", subtitle: "버터 사블레 · 아이싱", tags: ["취미", "키즈"], description: "소금 한 꼬집과 좋은 버터로 바삭한 사블레를 만들고 아이싱해요.", duration: "2시간", age: "15세 이상", processes: ["반죽", "성형", "굽기", "아이싱"], price: "68,000원", images: [`${imageBase}/image-2.webp`, `${imageBase}/image-3.webp`] },
  { id: "gift", title: "구움과자 선물 상자", subtitle: "마들렌 · 휘낭시에 · 쿠키", tags: ["단체", "기념일"], description: "마들렌, 휘낭시에, 쿠키를 하나의 상자에 담는 작은 베이킹 파티.", duration: "3시간", age: "15세 이상", processes: ["반죽", "팬닝", "굽기", "포장"], price: "92,000원", images: [`${imageBase}/image-4.webp`, `${imageBase}/image-1.webp`] },
  { id: "brioche", title: "주말 브리오슈", subtitle: "버터 풍미 · 부드러운 결", tags: ["취미"], description: "풍성한 버터 향과 부드러운 결을 가진 브리오슈를 함께 구워요.", duration: "4주 · 4회", age: "15세 이상", processes: ["반죽", "발효", "성형", "굽기"], price: "320,000원", images: [`${imageBase}/image-3.webp`, `${imageBase}/image-4.webp`] },
];

const STORAGE_KEY = "oven-and-crumb-classes";
const allSegments: ClassSegment[] = ["취미", "키즈", "단체", "기념일"];

function normalizeClasses(items: unknown[]): ClassItem[] {
  return items.map((item) => {
    const value = item as Partial<ClassItem> & { segment?: ClassSegment };
    const tags = Array.isArray(value.tags) && value.tags.length ? value.tags.filter((tag): tag is ClassSegment => allSegments.includes(tag)) : value.segment && allSegments.includes(value.segment) ? [value.segment] : ["취미"];
    const badge = value.badge === "추천" || value.badge === "인기" ? value.badge : undefined;
    const processes = Array.isArray(value.processes) ? value.processes.filter((process): process is string => typeof process === "string" && process.trim().length > 0) : [];
    return { ...value, tags, processes, images: Array.isArray(value.images) ? value.images : [], badge } as ClassItem;
  });
}

export function loadClasses(): ClassItem[] {
  if (typeof window === "undefined") return defaultClasses;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return defaultClasses;
    const parsed = JSON.parse(saved) as unknown[];
    return Array.isArray(parsed) ? normalizeClasses(parsed) : defaultClasses;
  } catch {
    return defaultClasses;
  }
}

export function saveClasses(classes: ClassItem[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(classes));
    return true;
  } catch (error) {
    if (error instanceof DOMException && (error.name === "QuotaExceededError" || error.code === 22)) return false;
    throw error;
  }
}

export function newClassId() {
  return `class-${Date.now()}`;
}
