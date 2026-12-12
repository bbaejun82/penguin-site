import { ArrowUpRight, Clock3, Search, Users, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ClassSegment, loadClasses } from "@/data/classes";

const filters: ("전체" | ClassSegment)[] = ["전체", "취미", "키즈", "단체", "기념일"];

function BrandMark() {
  return (
    <a className="brand-mark" href="#top" aria-label="오븐앤크럼 홈으로 이동">
      <span className="brand-icon" aria-hidden="true"><span /><span /><span /></span>
      <span className="brand-copy"><strong>oven & crumb</strong><small>BAKING ATELIER</small></span>
    </a>
  );
}

export default function Home() {
  const [classes] = useState(loadClasses);
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>("전체");
  const [query, setQuery] = useState("");
  const filteredClasses = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return classes.filter((item) => {
      const matchesFilter = activeFilter === "전체" || item.segment === activeFilter;
      const matchesSearch = !keyword || `${item.title} ${item.description} ${item.segment}`.toLowerCase().includes(keyword);
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, classes, query]);

  return (
    <div className="class-menu-page" id="top">
      <header className="simple-header">
        <div className="page-container header-inner">
          <BrandMark />
          <div className="header-actions"><a className="admin-link" href="/admin">관리자</a><a className="header-contact" href="mailto:hello@ovenandcrumb.kr?subject=수업 문의">수업 문의 <ArrowUpRight size={15} /></a></div>
        </div>
      </header>

      <main className="page-container">
        <section className="menu-heading">
          <p className="heading-kicker">OVEN & CRUMB · CLASS MENU</p>
          <h1>베이킹 수업 메뉴</h1>
          <p>만들고 싶은 품목을 골라보세요.</p>
        </section>

        <section className="catalog-tools" aria-label="수업 검색 및 필터">
          <div className="filter-tabs" role="tablist" aria-label="수업 유형 필터">
            {filters.map((filter) => <button key={filter} className={activeFilter === filter ? "active" : ""} onClick={() => setActiveFilter(filter)} role="tab" aria-selected={activeFilter === filter}>{filter}<span>{filter === "전체" ? classes.length : classes.filter((item) => item.segment === filter).length}</span></button>)}
          </div>
          <label className="catalog-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="수업명이나 키워드 검색" aria-label="수업 검색" />{query && <button onClick={() => setQuery("")} aria-label="검색어 지우기"><X size={15} /></button>}</label>
        </section>

        <div className="catalog-result-line"><span>{activeFilter} 수업 <strong>{filteredClasses.length}</strong>개</span>{query && <span>‘{query}’ 검색 결과</span>}</div>

        <section className="class-list" aria-label="베이킹 수업 목록">
          {filteredClasses.length > 0 ? filteredClasses.map((item, index) => (
            <article className="class-item" key={item.id}>
              <div className="class-photo">
                <div className="photo-scroll" aria-label={`${item.title} 사진 ${item.images.length}장`}>
                  {item.images.map((image, imageIndex) => <img key={`${item.id}-${imageIndex}`} src={image} alt={`${item.title} 사진 ${imageIndex + 1}`} />)}
                </div>
                <span className="class-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="photo-scroll-hint" aria-hidden="true">← 좌우로 넘겨보세요 →</span>
                <span className="photo-count" aria-hidden="true">{item.images.length} PHOTOS</span>
              </div>
              <div className="class-info">
                <div className="class-title-row"><div><span className="class-category">{item.segment}</span><h2>{item.title}</h2>{item.subtitle && <p className="class-subtitle">{item.subtitle}</p>}</div><span className="class-price">{item.price}</span></div>
                <div className="class-facts"><span><Clock3 size={15} />소요 시간 <strong>{item.duration}</strong></span><span><Users size={15} />권장 연령 <strong>{item.age}</strong></span></div>
                <p className="class-description">{item.description}</p>
                <a className="class-inquiry" href={`mailto:hello@ovenandcrumb.kr?subject=${encodeURIComponent(`${item.title} 수업 문의`)}`}>이 수업 문의하기 <ArrowUpRight size={15} /></a>
              </div>
            </article>
          )) : <div className="empty-results"><Search size={24} /><strong>검색 결과가 없어요.</strong><p>다른 키워드나 전체 필터로 다시 찾아보세요.</p><button onClick={() => { setQuery(""); setActiveFilter("전체"); }}>전체 수업 보기</button></div>}
        </section>
      </main>

      <footer className="simple-footer"><div className="page-container footer-inner"><BrandMark /><span>좋은 재료, 느린 시간, 따뜻한 테이블.</span></div></footer>
    </div>
  );
}
