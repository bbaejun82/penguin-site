import { ArrowUpRight, ChevronLeft, ChevronRight, Clock3, Search, Workflow, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ClassSegment, loadClasses } from "@/data/classes";
import { loadSiteSettings } from "@/data/site";
import ContactLinks from "@/components/ContactLinks";
import { fetchContent } from "@/data/remote";

const filters: ("전체" | ClassSegment)[] = ["전체", "취미", "키즈", "단체", "기념일"];

function ClassGallery({ item }: { item: ReturnType<typeof loadClasses>[number] & { order: number } }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(item.images.length > 1);
  const updateArrows = () => {
    const node = scrollRef.current;
    if (!node) return;
    const maxScroll = Math.max(0, node.scrollWidth - node.clientWidth);
    setCanScrollLeft(node.scrollLeft > 4);
    setCanScrollRight(node.scrollLeft < maxScroll - 4);
  };
  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    const refresh = () => requestAnimationFrame(updateArrows);
    refresh();
    node.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", refresh);
    return () => { node.removeEventListener("scroll", updateArrows); window.removeEventListener("resize", refresh); };
  }, [item.images.length]);
  const move = (direction: -1 | 1) => scrollRef.current?.scrollBy({ left: direction * (scrollRef.current.clientWidth || 1), behavior: "smooth" });
  return <div className="class-photo">
    <div className="photo-scroll" ref={scrollRef} aria-label={`${item.title} 사진 ${item.images.length}장`}>
      {item.images.map((image, imageIndex) => <div className="photo-slide" key={`${item.id}-${imageIndex}`}><img src={image} alt={`${item.title} 사진 ${imageIndex + 1}`} onLoad={updateArrows} /></div>)}
    </div>
    {item.badge && <span className={`class-badge badge-${item.badge === "추천" ? "recommend" : "popular"}`}>{item.badge}</span>}
    {canScrollLeft && <button className="photo-arrow photo-arrow-left" type="button" onClick={() => move(-1)} aria-label="이전 사진"><ChevronLeft size={17} /></button>}
    {canScrollRight && <button className="photo-arrow photo-arrow-right" type="button" onClick={() => move(1)} aria-label="다음 사진"><ChevronRight size={17} /></button>}
    <span className="photo-count" aria-hidden="true">{item.images.length} PHOTOS</span>
  </div>;
}
function BrandMark({ brandKo, brandEn, brandLogo }: { brandKo: string; brandEn: string; brandLogo: string }) { return <a className="brand-mark" href="/" aria-label={`${brandKo} 홈`}>{brandLogo ? <img className="brand-logo-image" src={brandLogo} alt="" /> : <span className="brand-icon" aria-hidden="true"><span /><span /><span /></span>}<span className="brand-copy"><strong>{brandKo}</strong><small>{brandEn}</small></span></a>; }

export default function Home() {
  const [classes, setClasses] = useState(loadClasses);
  const [site, setSite] = useState(loadSiteSettings);
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>("전체");
  const [query, setQuery] = useState("");
  useEffect(() => { fetchContent().then((content) => { setClasses(content.classes); setSite(content.site); }).catch(() => undefined); }, []);
  const filteredClasses = useMemo(() => { const keyword = query.trim().toLowerCase(); return classes.filter((item) => (activeFilter === "전체" || item.tags.includes(activeFilter)) && (!keyword || `${item.title} ${item.subtitle ?? ""} ${item.description} ${item.tags.join(" ")}`.toLowerCase().includes(keyword))); }, [activeFilter, classes, query]);
  return <div className="class-menu-page" id="top">
    <header className="simple-header"><div className="page-container header-inner"><BrandMark brandKo={site.brandKo} brandEn={site.brandEn} brandLogo={site.brandLogo} /><div className="header-actions"><a className="admin-link" href="/admin">관리자</a><a className="header-contact" href={`mailto:${site.contact}?subject=수업 문의`}>문의하기 <ArrowUpRight size={15} /></a><ContactLinks kakaoChannelUrl={site.kakaoChannelUrl} phone={site.phone} sms={site.sms} /></div></div></header>
    <main className="page-container"><section className="menu-heading"><p className="heading-kicker">{site.menuEyebrow}</p><h1>{site.menuTitle}</h1><p>{site.menuIntro}</p></section><section className="page-tabs" aria-label="페이지 이동"><a className="active" href="/">수업 품목</a><a href="/rental">공방 대여</a><a href="/location">위치 안내</a></section>
      <section className="catalog-tools" aria-label="수업 검색 및 태그 필터"><div className="filter-tabs" role="tablist" aria-label="수업 태그 필터">{filters.map((filter) => <button key={filter} className={activeFilter === filter ? "active" : ""} onClick={() => setActiveFilter(filter)} role="tab" aria-selected={activeFilter === filter}>{filter}<span>{filter === "전체" ? classes.length : classes.filter((item) => item.tags.includes(filter)).length}</span></button>)}</div><label className="catalog-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="수업명이나 키워드 검색" aria-label="수업 검색" />{query && <button onClick={() => setQuery("")} aria-label="검색어 지우기"><X size={15} /></button>}</label></section>
      <div className="catalog-result-line"><span>{activeFilter} 수업 <strong>{filteredClasses.length}</strong>개</span>{query && <span>‘{query}’ 검색 결과</span>}</div><section className="class-list" aria-label="베이킹 수업 목록">{filteredClasses.length > 0 ? filteredClasses.map((item, index) => <article className="class-item" key={item.id}><ClassGallery item={{ ...item, order: index + 1 }} /><div className="class-info"><div className="class-title-row"><div><div className="class-tags">{item.tags.map((tag) => <span className="class-category" key={tag}>{tag}</span>)}</div><h2>{item.title}</h2>{item.subtitle && <p className="class-subtitle">{item.subtitle}</p>}</div><span className="class-price">{item.price || "문의"}</span></div><div className="class-facts"><span><Clock3 size={15} />소요 시간 <strong>{item.duration}</strong></span><span className="class-processes"><Workflow size={15} />공정 <strong>{item.processes?.length ? item.processes.join(", ") : "별도 안내"}</strong></span></div><p className="class-description">{item.description}</p><a className="class-inquiry" href={(site.kakaoChannelUrl || "https://pf.kakao.com/_AAiKK/chat").replace(/^http:\/\//, "https://")} target="_blank" rel="noopener noreferrer" onClick={() => { const template = site.inquiryMessageTemplate || "안녕하세요. '{수업명}' 수업 문의 드려요.\n인원 :\n희망 일자 :"; const message = template.replace(/\{수업명\}/g, item.title); void navigator.clipboard?.writeText(message).catch(() => undefined); }}>카카오톡으로 수업 문의하기 <ArrowUpRight size={15} /></a></div></article>) : <div className="empty-results"><Search size={24} /><strong>검색 결과가 없어요.</strong><p>다른 키워드나 전체 태그로 다시 찾아보세요.</p><button onClick={() => { setQuery(""); setActiveFilter("전체"); }}>전체 수업 보기</button></div>}</section></main>
    <footer className="simple-footer"><div className="page-container footer-inner"><BrandMark brandKo={site.brandKo} brandEn={site.brandEn} brandLogo={site.brandLogo} /><div className="footer-copy"><span>좋은 재료, 느린 시간, 따뜻한 테이블.</span>{site.businessNumber && <small>사업자등록번호 {site.businessNumber}</small>}</div></div></footer>
  </div>;
}
