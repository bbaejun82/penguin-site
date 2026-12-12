import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Heart,
  Instagram,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Plus,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const imageBase = "/manus-storage/public/async-images/I4EMbTip98eikA3BgBNczC";

const classes = [
  {
    id: "madeleine",
    title: "퇴근 후 마들렌",
    category: "원데이",
    categoryKey: "one-day",
    eyebrow: "가벼운 저녁 수업",
    description: "레몬 제스트와 발효 버터로 겉은 바삭하고 속은 촉촉한 마들렌을 구워요.",
    detail: "작은 틀에 담기는 반죽의 온도와 굽기 타이밍을 익히는 수업입니다. 구운 뒤에는 따뜻한 차와 함께 시식하고, 포장까지 직접 마무리해요.",
    duration: "2시간 30분",
    level: "초급",
    people: "4–6명",
    price: "₩78,000",
    image: `${imageBase}/image-2.webp`,
    accent: "cream",
    tags: ["마들렌", "선물 포장", "티타임"],
  },
  {
    id: "sourdough",
    title: "시그니처 사워도우",
    category: "정규",
    categoryKey: "regular",
    eyebrow: "3주 발효 베이킹",
    description: "나만의 르방을 만들고, 매일의 온도에 맞춰 천천히 빵을 완성해요.",
    detail: "3주 동안 두 번의 오프라인 수업과 온라인 피드백으로 진행합니다. 반죽의 감각부터 성형, 스팀 굽기까지 기본을 반복하며 익혀요.",
    duration: "3주 · 2회",
    level: "중급",
    people: "4명",
    price: "₩248,000",
    image: `${imageBase}/image-3.webp`,
    accent: "sage",
    tags: ["르방", "발효", "반죽 관리"],
  },
  {
    id: "tart",
    title: "계절 과일 타르트",
    category: "원데이",
    categoryKey: "one-day",
    eyebrow: "봄 시즌 클래스",
    description: "바삭한 사블레 타르트 위에 제철 과일과 가벼운 크림을 올려요.",
    detail: "계절마다 달라지는 과일의 향과 수분을 고려해 타르트의 균형을 배웁니다. 15cm 타르트 한 판을 완성해 가져가요.",
    duration: "3시간",
    level: "초급",
    people: "4–6명",
    price: "₩96,000",
    image: `${imageBase}/image-4.webp`,
    accent: "rose",
    tags: ["타르트", "제철 과일", "디저트"],
  },
  {
    id: "sable",
    title: "프렌치 버터 사블레",
    category: "원데이",
    categoryKey: "one-day",
    eyebrow: "고소한 오후 수업",
    description: "소금 한 꼬집과 좋은 버터로 바삭한 사블레를 만들고 아이싱해요.",
    detail: "반죽의 결을 살리는 믹싱과 커팅, 오븐 안에서 모양을 지키는 법을 배웁니다. 작은 틴 케이스에 담아 선물하기 좋아요.",
    duration: "2시간",
    level: "초급",
    people: "4–8명",
    price: "₩68,000",
    image: `${imageBase}/image-2.webp`,
    accent: "butter",
    tags: ["사블레", "아이싱", "선물"],
  },
  {
    id: "gift",
    title: "구움과자 선물 상자",
    category: "선물",
    categoryKey: "gift",
    eyebrow: "월간 테마 클래스",
    description: "마들렌, 휘낭시에, 쿠키를 하나의 상자에 담는 작은 베이킹 파티.",
    detail: "매달 다른 테마로 세 가지 구움과자를 만들어요. 받는 사람을 생각하며 구성과 포장까지 완성하는 따뜻한 수업입니다.",
    duration: "3시간",
    level: "초급",
    people: "4–6명",
    price: "₩92,000",
    image: `${imageBase}/image-4.webp`,
    accent: "peach",
    tags: ["구움과자", "포장", "월간 테마"],
  },
  {
    id: "brioche",
    title: "주말 브리오슈",
    category: "정규",
    categoryKey: "regular",
    eyebrow: "주말 아침 베이킹",
    description: "풍성한 버터 향과 부드러운 결을 가진 브리오슈를 함께 구워요.",
    detail: "풍부한 유지방 반죽을 다루는 법, 저온 숙성과 성형을 익힙니다. 갓 구운 브리오슈로 늦은 아침을 함께 나눠요.",
    duration: "4주 · 4회",
    level: "중급",
    people: "4명",
    price: "₩320,000",
    image: `${imageBase}/image-3.webp`,
    accent: "honey",
    tags: ["브리오슈", "숙성", "주말"],
  },
] as const;

type ClassItem = (typeof classes)[number];

const filters = [
  { key: "all", label: "전체 수업" },
  { key: "one-day", label: "원데이 클래스" },
  { key: "regular", label: "정규 수업" },
  { key: "gift", label: "선물 클래스" },
];

function BrandMark() {
  return (
    <a className="brand-mark" href="#top" aria-label="오븐앤크럼 홈으로 이동">
      <span className="brand-icon" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className="brand-copy">
        <strong>oven & crumb</strong>
        <small>BAKING ATELIER</small>
      </span>
    </a>
  );
}

function SectionLabel({ number, children }: { number: string; children: string }) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <i />
      <b>{children}</b>
    </div>
  );
}

function DetailModal({ item, onClose }: { item: ClassItem; onClose: () => void }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="class-modal" role="dialog" aria-modal="true" aria-labelledby="class-modal-title">
        <button className="modal-close" onClick={onClose} aria-label="상세 정보 닫기">
          <X size={18} />
        </button>
        <div className="modal-image-wrap">
          <img src={item.image} alt={item.title} />
          <span className="image-badge">{item.category}</span>
        </div>
        <div className="modal-body">
          <p className="eyebrow">{item.eyebrow}</p>
          <h2 id="class-modal-title">{item.title}</h2>
          <p className="modal-description">{item.detail}</p>
          <div className="modal-facts">
            <div><Clock3 size={17} /><span>소요 시간<strong>{item.duration}</strong></span></div>
            <div><Sparkles size={17} /><span>난이도<strong>{item.level}</strong></span></div>
            <div><Users size={17} /><span>정원<strong>{item.people}</strong></span></div>
          </div>
          <div className="modal-footer">
            <div><small>수강료</small><strong>{item.price}</strong></div>
            <a className="button button-primary" href="mailto:hello@ovenandcrumb.kr?subject=수업 문의 - {item.title}">
              이 수업 문의하기 <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function Home() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedClass, setSelectedClass] = useState<ClassItem | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(0);

  const visibleClasses = useMemo(
    () => activeFilter === "all" ? classes : classes.filter((item) => item.categoryKey === activeFilter),
    [activeFilter],
  );

  const scrollToMenu = () => {
    document.querySelector("#classes")?.scrollIntoView({ behavior: "smooth" });
    setMobileMenuOpen(false);
  };

  return (
    <div className="site-shell" id="top">
      <header className="site-header">
        <div className="container header-inner">
          <BrandMark />
          <nav className={`main-nav ${mobileMenuOpen ? "is-open" : ""}`} aria-label="주요 메뉴">
            <a href="#classes" onClick={() => setMobileMenuOpen(false)}>수업 메뉴</a>
            <a href="#story" onClick={() => setMobileMenuOpen(false)}>공방 이야기</a>
            <a href="#visit" onClick={() => setMobileMenuOpen(false)}>방문 안내</a>
            <a className="nav-cta" href="mailto:hello@ovenandcrumb.kr?subject=오븐앤크럼 수업 문의" onClick={() => setMobileMenuOpen(false)}>
              수업 문의 <ArrowUpRight size={15} />
            </a>
          </nav>
          <button className="mobile-menu-toggle" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? "메뉴 닫기" : "메뉴 열기"} aria-expanded={mobileMenuOpen}>
            {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-wash" />
          <div className="container hero-grid">
            <div className="hero-content">
              <p className="eyebrow hero-eyebrow"><span className="eyebrow-dot" /> 작은 오븐에서 시작되는 이야기</p>
              <h1>천천히,<br /><em>제대로</em> 구워요.</h1>
              <p className="hero-lede">좋은 재료와 느린 시간을 믿는<br className="desktop-only" /> 베이킹 공방, 오븐앤크럼입니다.</p>
              <button className="button button-dark hero-button" onClick={scrollToMenu}>수업 메뉴 보기 <ArrowDown size={17} /></button>
              <div className="hero-note"><span>01</span><i /> 계절마다 달라지는 작은 수업</div>
            </div>
            <div className="hero-photo-wrap">
              <div className="hero-photo-frame">
                <img src={`${imageBase}/image-1.webp`} alt="따뜻한 빛이 머무는 베이킹 공방의 작업대" />
              </div>
              <div className="hero-sticker"><Sparkles size={14} /><span>made<br />with care</span></div>
              <div className="hero-caption"><span>01 / 04</span><i /><span>atelier mood</span></div>
            </div>
          </div>
          <div className="hero-scroll"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></div>
        </section>

        <section className="intro-section" id="story">
          <div className="container intro-grid">
            <SectionLabel number="01" children="OUR PHILOSOPHY" />
            <div className="intro-copy">
              <p className="display-copy">반죽을 만지는 손끝에<br /><em>마음</em>이 머물도록.</p>
              <div className="intro-detail">
                <p>오븐앤크럼은 한 번에 많이 만들기보다, 한 사람 한 사람의 속도에 맞춰 제대로 익히는 시간을 좋아해요. 오늘 만든 빵이 내일의 식탁까지 이어지도록 말이죠.</p>
                <a className="text-link" href="#visit">공방 이야기 더 보기 <ArrowRight size={15} /></a>
              </div>
            </div>
          </div>
          <div className="marquee" aria-hidden="true"><div>GOOD INGREDIENTS&nbsp;&nbsp; • &nbsp;&nbsp;SLOW MOMENTS&nbsp;&nbsp; • &nbsp;&nbsp;WARM TABLES&nbsp;&nbsp; • &nbsp;&nbsp;</div></div>
        </section>

        <section className="classes-section" id="classes">
          <div className="container">
            <div className="section-heading-row">
              <div>
                <SectionLabel number="02" children="CLASS MENU" />
                <h2>이번 주에 만들고 싶은<br /><em>빵을 골라보세요.</em></h2>
              </div>
              <p className="heading-aside">처음 만나는 분도, 반죽과 조금 더 친해지고 싶은 분도<br className="desktop-only" /> 각자의 속도로 즐길 수 있는 수업을 준비했어요.</p>
            </div>
            <div className="filter-row" role="tablist" aria-label="수업 카테고리">
              {filters.map((filter) => (
                <button key={filter.key} className={`filter-chip ${activeFilter === filter.key ? "active" : ""}`} onClick={() => setActiveFilter(filter.key)} role="tab" aria-selected={activeFilter === filter.key}>
                  {filter.label}<span>{filter.key === "all" ? classes.length : classes.filter((item) => item.categoryKey === filter.key).length}</span>
                </button>
              ))}
            </div>
            <div className="class-grid" key={activeFilter}>
              {visibleClasses.map((item, index) => (
                <article className={`class-card accent-${item.accent} card-${index % 3}`} key={item.id}>
                  <button className="card-image-button" onClick={() => setSelectedClass(item)} aria-label={`${item.title} 상세 보기`}>
                    <div className="class-image-wrap"><img src={item.image} alt="" /><span className="image-badge">{item.category}</span><span className="image-arrow"><ArrowUpRight size={17} /></span></div>
                  </button>
                  <div className="class-card-body">
                    <p className="eyebrow">{item.eyebrow}</p>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <div className="card-meta"><span>{item.duration}</span><span>{item.price}</span></div>
                    <button className="card-more" onClick={() => setSelectedClass(item)}>자세히 보기 <ChevronRight size={15} /></button>
                  </div>
                </article>
              ))}
            </div>
            <div className="menu-bottom-note"><Heart size={15} fill="currentColor" /> 모든 수업은 소수 정원으로 진행합니다. &nbsp;·&nbsp; 재료비와 포장비가 포함되어 있어요.</div>
          </div>
        </section>

        <section className="experience-section">
          <div className="container experience-grid">
            <div className="experience-photo"><img src={`${imageBase}/image-3.webp`} alt="밀가루가 남은 작업대 위의 사워도우" /><div className="photo-note"><span>FROM FLOUR</span><strong>TO CRUMB</strong></div></div>
            <div className="experience-copy">
              <SectionLabel number="03" children="THE EXPERIENCE" />
              <h2>손으로 배우는<br /><em>작은 차이.</em></h2>
              <p>계량하는 순간부터 오븐 문을 여는 순간까지. 눈으로 보고, 손으로 만지고, 향으로 확인하는 수업을 지향합니다.</p>
              <div className="experience-list">
                {[
                  ["01", "소수 정원", "최대 8명, 각자의 작업대에서 차분하게"],
                  ["02", "좋은 재료", "제철 식재료와 오래 쓰는 도구"],
                  ["03", "작은 포장", "오늘 만든 것을 내일도 맛있게"],
                ].map(([number, title, copy]) => (
                  <div className="experience-item" key={number}><span>{number}</span><div><strong>{title}</strong><p>{copy}</p></div><Check size={16} /></div>
                ))}
              </div>
              <a className="text-link" href="#visit">공방 둘러보기 <ArrowRight size={15} /></a>
            </div>
          </div>
        </section>

        <section className="faq-section">
          <div className="container faq-grid">
            <div><SectionLabel number="04" children="GOOD TO KNOW" /><h2>수업 전에<br /><em>궁금한 것들.</em></h2></div>
            <div className="faq-list">
              {[
                ["베이킹을 처음 해도 참여할 수 있나요?", "물론이에요. 모든 원데이 클래스는 초보자를 기준으로 천천히 진행합니다. 계량부터 포장까지 옆에서 함께할게요."],
                ["수업은 어디에서 진행하나요?", "서울 연남동의 작은 공방에서 진행합니다. 자세한 위치와 오시는 길은 아래 방문 안내에서 확인해 주세요."],
                ["알레르기 재료를 바꿀 수 있나요?", "수업마다 가능한 재료와 어려운 재료가 달라요. 신청 전 문의 메일로 알려주시면 가장 좋은 방법을 함께 찾아볼게요."],
              ].map(([question, answer], index) => (
                <div className={`faq-item ${expanded === index ? "open" : ""}`} key={question}>
                  <button onClick={() => setExpanded(expanded === index ? null : index)} aria-expanded={expanded === index}><span>{question}</span>{expanded === index ? <Minus size={17} /> : <Plus size={17} />}</button>
                  <div className="faq-answer"><p>{answer}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="visit-section" id="visit">
          <div className="container visit-inner">
            <div className="visit-content"><SectionLabel number="05" children="COME VISIT" /><h2>따뜻한 냄새가 나는<br /><em>곳으로 오세요.</em></h2><p>수업이 없는 시간에도 공방 문은 살짝 열려 있어요.<br />궁금한 점이 있다면 편하게 인사 건네요.</p><a className="button button-light" href="mailto:hello@ovenandcrumb.kr?subject=오븐앤크럼 방문 문의">수업 문의하기 <MessageCircle size={16} /></a></div>
            <div className="visit-card"><div className="map-graphic"><span className="map-line line-one" /><span className="map-line line-two" /><span className="map-dot"><MapPin size={19} /></span><span className="map-label">OVEN<br />& CRUMB</span></div><div className="visit-details"><div><MapPin size={16} /><span>서울 마포구 성미산로 17길 28, 2층</span></div><div><CalendarDays size={16} /><span>화–토 11:00–19:00 <small>일·월 휴무</small></span></div><div><Instagram size={16} /><span>@ovenandcrumb <small>작업실의 오늘</small></span></div></div></div>
          </div>
        </section>
      </main>

      <footer className="site-footer"><div className="container footer-inner"><BrandMark /><p>좋은 재료, 느린 시간, 따뜻한 테이블.</p><div className="footer-right"><span>© 2025 oven & crumb</span><a href="mailto:hello@ovenandcrumb.kr">hello@ovenandcrumb.kr</a></div></div></footer>

      {selectedClass && <DetailModal item={selectedClass} onClose={() => setSelectedClass(null)} />}
    </div>
  );
}
