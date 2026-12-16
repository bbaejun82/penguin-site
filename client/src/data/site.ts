export type RentalEquipment = { name: string; size: string; quantity: string; };
export type RentalOption = { id: string; label: string; price: string; description: string; };

export function getRentalOptions(site: Partial<SiteSettings> & { rentalDurations?: string[]; rentalOptions?: RentalOption[] }): RentalOption[] {
  if (Array.isArray(site.rentalOptions) && site.rentalOptions.length) return site.rentalOptions;
  return (site.rentalDurations ?? ["3시간", "6시간", "종일(자정까지)"]).map((label, index) => ({ id: `rental-${index + 1}`, label, price: "", description: "공간 전체 이용" }));
}

export type SiteSettings = {
  brandKo: string;
  brandEn: string;
  brandLogo: string;
  menuEyebrow: string;
  menuTitle: string;
  menuIntro: string;
  menuCountNote: string;
  rentalEyebrow: string;
  rentalTitle: string;
  rentalIntro: string;
  rentalDescription: string;
  rentalImages: string[];
  rentalEquipment: RentalEquipment[];
  rentalEquipmentEyebrow: string;
  rentalEquipmentTitle: string;
  rentalEquipmentIntro: string;
  menuFooterCopy: string;
  rentalFooterCopy: string;
  rentalDurations: string[];
  rentalOptions: RentalOption[];
  processes: string[];
  locationEyebrow: string;
  locationVisitEyebrow: string;
  locationVisitTitle: string;
  parkingInfo: string;
  locationTitle: string;
  locationIntro: string;
  address: string;
  hours: string;
  contact: string;
  mapNote: string;
  locationImages: string[];
  mapEmbedUrl: string;
  kakaoChannelUrl: string;
  instagramUrl: string;
  naverBlogUrl: string;
  inquiryMessageTemplate: string;
  phone: string;
  sms: string;
  businessNumber: string;
};

const imageBase = "/manus-storage/public/async-images/I4EMbTip98eikA3BgBNczC";
export const defaultSiteSettings: SiteSettings = {
  brandKo: "펭귄키친", brandEn: "PENGUIN KITCHEN", brandLogo: "", menuEyebrow: "PENGUIN KITCHEN · CLASS MENU", menuTitle: "베이킹 수업 메뉴", menuIntro: "만들고 싶은 품목을 골라보세요.", menuCountNote: "",
  rentalEyebrow: "PENGUIN KITCHEN · SPACE RENTAL", rentalTitle: "공방 대여", rentalIntro: "좋은 장면을 만들 수 있는 따뜻한 공간입니다.", rentalDescription: "베이킹 모임, 촬영, 소규모 클래스와 브랜드 행사를 위한 공간을 대여합니다. 넓은 작업대와 자연광이 머무는 오븐 공간을 편하게 사용해보세요.", rentalImages: [`${imageBase}/image-1.webp`, `${imageBase}/image-2.webp`, `${imageBase}/image-3.webp`, `${imageBase}/image-4.webp`], rentalEquipment: [], rentalEquipmentEyebrow: "AVAILABLE EQUIPMENT", rentalEquipmentTitle: "보유 물품", rentalEquipmentIntro: "공방에서 이용할 수 있는 도구와 물품을 확인해 보세요.", menuFooterCopy: "좋은 재료, 느린 시간, 따뜻한 테이블.", rentalFooterCopy: "사진 촬영 · 모임 · 소규모 행사", rentalDurations: ["3시간", "6시간", "종일(자정까지)"], rentalOptions: [{ id: "rental-3h", label: "3시간", price: "", description: "공간 전체 이용" }, { id: "rental-6h", label: "6시간", price: "", description: "공간 전체 이용" }, { id: "rental-day", label: "종일(자정까지)", price: "", description: "공간 전체 이용" }], processes: ["반죽", "팬닝", "발효", "성형", "굽기", "글라사주", "아이싱", "데코", "포장"],
  locationEyebrow: "PENGUIN KITCHEN · VISIT", locationVisitEyebrow: "COME VISIT US", locationVisitTitle: "따뜻한 냄새가 나는\n곳으로 오세요.", parkingInfo: "주차 안내를 입력해 주세요.", locationTitle: "위치 안내", locationIntro: "찾아오는 길과 운영 시간을 안내합니다.", address: "서울 마포구 성미산로 17길 28, 2층", hours: "화–토 11:00–19:00 · 일·월 휴무", contact: "hello@penguinkitchen.kr", mapNote: "연남동 골목 안, 작은 오븐 간판을 찾아주세요.", locationImages: [], mapEmbedUrl: "", kakaoChannelUrl: "", instagramUrl: "", naverBlogUrl: "", inquiryMessageTemplate: "안녕하세요. '{수업명}' 수업 문의 드려요.\n인원 :\n희망 일자 :", phone: "", sms: "", businessNumber: "",
};
const STORAGE_KEY = "penguin-kitchen-site";
export function loadSiteSettings(): SiteSettings { if (typeof window === "undefined") return defaultSiteSettings; try { const saved = window.localStorage.getItem(STORAGE_KEY); return saved ? { ...defaultSiteSettings, ...JSON.parse(saved) } : defaultSiteSettings; } catch { return defaultSiteSettings; } }
export function saveSiteSettings(settings: SiteSettings): boolean { try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); return true; } catch { return false; } }
