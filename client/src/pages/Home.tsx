import { ArrowUpRight, Clock3, Users } from "lucide-react";

const imageBase = "/manus-storage/public/async-images/I4EMbTip98eikA3BgBNczC";

const classes = [
  { title: "퇴근 후 마들렌", category: "원데이 클래스", description: "레몬 제스트와 발효 버터로 겉은 바삭하고 속은 촉촉한 마들렌을 구워요.", duration: "2시간 30분", age: "15세 이상", price: "78,000원", images: [`${imageBase}/image-2.webp`, `${imageBase}/image-4.webp`, `${imageBase}/image-1.webp`] },
  { title: "시그니처 사워도우", category: "정규 수업", description: "나만의 르방을 만들고, 매일의 온도에 맞춰 천천히 빵을 완성해요.", duration: "3주 · 2회", age: "15세 이상", price: "248,000원", images: [`${imageBase}/image-3.webp`, `${imageBase}/image-1.webp`, `${imageBase}/image-2.webp`] },
  { title: "계절 과일 타르트", category: "원데이 클래스", description: "바삭한 사블레 타르트 위에 제철 과일과 가벼운 크림을 올려요.", duration: "3시간", age: "15세 이상", price: "96,000원", images: [`${imageBase}/image-4.webp`, `${imageBase}/image-2.webp`, `${imageBase}/image-3.webp`] },
  { title: "프렌치 버터 사블레", category: "원데이 클래스", description: "소금 한 꼬집과 좋은 버터로 바삭한 사블레를 만들고 아이싱해요.", duration: "2시간", age: "15세 이상", price: "68,000원", images: [`${imageBase}/image-2.webp`, `${imageBase}/image-3.webp`] },
  { title: "구움과자 선물 상자", category: "선물 클래스", description: "마들렌, 휘낭시에, 쿠키를 하나의 상자에 담는 작은 베이킹 파티.", duration: "3시간", age: "15세 이상", price: "92,000원", images: [`${imageBase}/image-4.webp`, `${imageBase}/image-1.webp`] },
  { title: "주말 브리오슈", category: "정규 수업", description: "풍성한 버터 향과 부드러운 결을 가진 브리오슈를 함께 구워요.", duration: "4주 · 4회", age: "15세 이상", price: "320,000원", images: [`${imageBase}/image-3.webp`, `${imageBase}/image-4.webp`] },
];

function BrandMark() {
  return (
    <a className="brand-mark" href="#top" aria-label="오븐앤크럼 홈으로 이동">
      <span className="brand-icon" aria-hidden="true"><span /><span /><span /></span>
      <span className="brand-copy"><strong>oven & crumb</strong><small>BAKING ATELIER</small></span>
    </a>
  );
}

export default function Home() {
  return (
    <div className="class-menu-page" id="top">
      <header className="simple-header">
        <div className="page-container header-inner">
          <BrandMark />
          <a className="header-contact" href="mailto:hello@ovenandcrumb.kr?subject=수업 문의">수업 문의 <ArrowUpRight size={15} /></a>
        </div>
      </header>

      <main className="page-container">
        <section className="menu-heading">
          <p className="heading-kicker">OVEN & CRUMB · CLASS MENU</p>
          <h1>베이킹 수업 메뉴</h1>
          <p>만들고 싶은 품목을 골라보세요.</p>
        </section>

        <section className="class-list" aria-label="베이킹 수업 목록">
          {classes.map((item, index) => (
            <article className="class-item" key={item.title}>
              <div className="class-photo">
                <div className="photo-scroll" aria-label={`${item.title} 사진 ${item.images.length}장`}>
                  {item.images.map((image, imageIndex) => <img key={`${item.title}-${imageIndex}`} src={image} alt={`${item.title} 사진 ${imageIndex + 1}`} />)}
                </div>
                <span className="class-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="photo-scroll-hint" aria-hidden="true">← 좌우로 넘겨보세요 →</span>
                <span className="photo-count" aria-hidden="true">{item.images.length} PHOTOS</span>
              </div>
              <div className="class-info">
                <div className="class-title-row">
                  <div><span className="class-category">{item.category}</span><h2>{item.title}</h2></div>
                  <span className="class-price">{item.price}</span>
                </div>
                <div className="class-facts">
                  <span><Clock3 size={15} />소요 시간 <strong>{item.duration}</strong></span>
                  <span><Users size={15} />권장 연령 <strong>{item.age}</strong></span>
                </div>
                <p className="class-description">{item.description}</p>
                <a className="class-inquiry" href={`mailto:hello@ovenandcrumb.kr?subject=${encodeURIComponent(`${item.title} 수업 문의`)}`}>
                  이 수업 문의하기 <ArrowUpRight size={15} />
                </a>
              </div>
            </article>
          ))}
        </section>
      </main>

      <footer className="simple-footer">
        <div className="page-container footer-inner"><BrandMark /><span>좋은 재료, 느린 시간, 따뜻한 테이블.</span></div>
      </footer>
    </div>
  );
}
