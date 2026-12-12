# 오븐앤크럼 웹사이트 아키텍처 & 디자인

## Architecture
- Frontend: React 19 + TypeScript + Vite
- Styling: Tailwind CSS v4와 프로젝트 전역 CSS 토큰
- Routing: Wouter, 현재 공개 route는 `/`
- UI: lucide-react 아이콘, 로컬 상태 기반 필터·상세 모달·모바일 메뉴
- Backend: 없음. 공개 소개 페이지와 mailto CTA로 구성
- Assets: Manus Storage의 생성 이미지 URL을 컴포넌트에서 직접 사용

## Chosen style: Modern artisan bakery editorial

### Design Movement
현대적인 아티장 베이커리 에디토리얼과 소박한 프렌치 키친 무드를 결합한다.

### Core Principles
1. 재료가 느껴지는 따뜻한 여백과 종이 질감
2. 사진과 짧은 문장이 주인공인 조용한 고급감
3. 필터·모달·CTA는 작고 명확하게, 조작은 가볍게
4. 모바일에서도 카드와 가격 정보의 위계를 흐리지 않기

### Color Philosophy
버터 크림을 바탕으로 테라코타를 시그니처 포인트로 사용한다. 잉크 브라운은 검정보다 부드럽고 읽기 쉬우며, 세이지 그린은 재료와 손의 감각을 보완한다.

### Layout Paradigm
중앙 정렬 그리드 대신, 히어로에서는 비대칭 2단 구성으로 이야기와 사진을 분리한다. 이후 섹션은 넓은 좌우 여백과 겹침 카드, 리듬감 있는 섹션 넘버로 흐름을 만든다.

### Signature Elements
- 작은 섹션 넘버와 가는 규칙선
- 둥근 사각형 안의 테라코타 레이블
- 사진 위에 놓이는 종이 카드와 미세한 그림자

### Interaction Philosophy
필터는 메뉴를 숨기기보다 다음 탐색을 돕는 도구로 느껴지게 한다. 상세 모달은 카드에서 자연스럽게 확장되며, 문의 CTA는 항상 다음 행동이 무엇인지 문장으로 설명한다.

### Animation
입장 시 히어로 콘텐츠는 짧은 위쪽 이동과 페이드로 등장한다. 카드 hover는 이미지가 아주 조금 확대되고, 테라코타 화살표가 이동한다. 모달은 scale 0.98에서 1로 부드럽게 열린다. 장식 애니메이션은 빠르고 절제한다.

### Typography System
- Display: `Cormorant Garamond`, 한국어 fallback은 `Noto Serif KR`
- Body: `DM Sans`, 한국어 fallback은 `Noto Sans KR`
- 큰 제목은 짧게, 본문은 16px 이상과 넉넉한 line-height를 유지한다.

### Brand Essence
매일의 식탁에 오래 남는 구움과자를 함께 만드는 작은 베이킹 공방. personality: 다정한, 정직한, 감각적인.

### Brand Voice
- 헤드라인: 짧고 감각적인 문장, 계절과 손의 움직임을 언급한다.
- CTA: 부담 없이 다음 행동을 안내한다.
- 예시: “천천히, 제대로 구워요.” / “이번 주에 만들고 싶은 빵을 골라보세요.”

### Wordmark & Logo
`oven & crumb` 소문자 워드마크 옆에 작은 오븐 창 모양의 둥근 사각 아이콘을 둔다. 아이콘 안에는 점 세 개를 배치해 오븐의 열과 크럼을 상징한다.

### Signature Brand Color
Oven Terracotta `#B85C3E` — 구워진 가장자리와 공방의 따뜻한 빛을 연상시키는 고유 포인트 컬러.
