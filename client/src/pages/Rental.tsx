import { ArrowUpRight, Clock3 } from "lucide-react";
import { useEffect, useState } from "react";
import { loadSiteSettings } from "@/data/site";
import ContactLinks from "@/components/ContactLinks";
import { fetchContent } from "@/data/remote";

export default function Rental() {
  const [site, setSite] = useState(loadSiteSettings);
  useEffect(() => { fetchContent().then((content) => setSite(content.site)).catch(() => undefined); }, []);
  return <div className="content-page"><header className="simple-header"><div className="page-container header-inner"><a className="text-brand" href="/"><strong>{site.brandKo}</strong><small>{site.brandEn}</small></a><div className="header-contact-group"><ContactLinks kakaoChannelUrl={site.kakaoChannelUrl} phone={site.phone} sms={site.sms} /><a className="admin-link" href="/admin">관리자</a></div></div></header><main className="page-container"><section className="menu-heading content-heading"><p className="heading-kicker">{site.rentalEyebrow}</p><h1>{site.rentalTitle}</h1><p>{site.rentalIntro}</p></section><section className="page-tabs" aria-label="페이지 이동"><a href="/">수업 품목</a><a className="active" href="/rental">공방 대여</a><a href="/location">위치 안내</a></section><section className="rental-intro"><p>{site.rentalDescription}</p><a className="header-contact" href={`mailto:${site.contact}?subject=공방 대여 문의`}>대여 문의하기 <ArrowUpRight size={15} /></a></section><section className="rental-gallery">{site.rentalImages.map((image, index) => <figure key={`${image}-${index}`}><img src={image} alt={`${site.rentalTitle} 공간 사진 ${index + 1}`} /><figcaption>{String(index + 1).padStart(2, "0")}</figcaption></figure>)}</section><section className="rental-options"><div className="section-mini-title">RENTAL OPTIONS</div><div className="rental-option-grid">{site.rentalDurations.map((duration) => <div className="rental-option" key={duration}><Clock3 size={18} /><strong>{duration}</strong><span>공간 전체 이용</span></div>)}</div></section></main><footer className="simple-footer"><div className="page-container footer-inner"><span>{site.brandKo} · {site.brandEn}</span><span>사진 촬영 · 모임 · 소규모 행사</span></div></footer></div>;
}
