# Personal Space 웹 디자인과 구현 기준

형태는 페이지의 목적을 따릅니다. 공통 프레임·글꼴·토큰·탐색을 사용하고, 정보의 우선순위에 맞게 제목 크기·읽기 폭·여백·모션 강도를 다르게 정합니다. 이 원칙은 설계와 검증에 사용합니다.

## 페이지별 목적과 모션

| 페이지 | 읽기 순서와 표현 | 모션의 역할 |
| --- | --- | --- |
| Home · Impression-first | 이름과 직무, 개인 공간 소개와 Portfolio 링크를 먼저 읽습니다. Split Aperture와 색인으로 첫인상을 만듭니다. | 조형의 입력 피드백과 GL→SVG 연결을 유지합니다. 핵심 링크는 조형 없이도 사용합니다. |
| Portfolio · Communication-first | 역할·성과·경력을 먼저 보여주고 사례 원문과 도식은 펼쳐 읽습니다. 검증 조건은 펼치기 전에도 확인할 수 있습니다. | 링크, 포커스, 네이티브 펼침과 도식의 상태 변화에 사용합니다. 읽기 시작을 지연시키지 않습니다. |
| Lab · Exploration-first | 질문·가설·과정·결과·한계를 공개한 순서대로 탐색합니다. 공개 자료가 없을 때는 실제 빈 상태를 보여줍니다. | 실행 가능한 실험이 콘텐츠일 때 사용합니다. 공통 지면과 글 본문은 정적으로 읽습니다. |
| Writing · Reading-first | 차분한 제목과 읽기 폭에 맞춘 문단, 인용, 링크, 코드·표를 제공합니다. | 공통 탐색과 조작 피드백을 사용합니다. 본문을 스크롤이나 포인터 입력에 맞춰 늦게 표시하지 않습니다. |

새 모션은 사용자의 입력이나 상태를 설명하는 데 필요한 경우 선택합니다. 정적 상태에서도 정보와 탐색이 이어져야 합니다. 공통 경로 전환과 Reduced motion의 기본 탐색을 유지합니다.

## 공통 지면

- [styles.css](../../apps/web/src/styles.css)의 원시 팔레트와 의미 토큰을 사용합니다. Editorial Light `#eaebe7` / `#171d23`, Cinematic Dark `#090b0d` / `#f0f1ef`. Dark의 포인트는 `#e8ff9d`, Light의 포인트는 `#32581c`입니다. Accent, 정보 보조색, Focus, Figure, Code를 별도로 지정합니다. 구분선은 장식입니다. 링크·선택·포커스는 밑줄·굵기·아웃라인으로 함께 전달합니다.
- 프레임 최대 1,360px과 가변 gutter, 읽기 720px, 넓은 Lab 자료 1,050px, Writing 색인 840px. 공통 간격은 4·8·12·16·24·32·48·64px입니다. 사례의 비대칭과 Home의 조형 비율은 각각의 페이지 CSS에 둡니다.
- Home과 주요 제목은 Archivo Variable 라틴 서브셋을 사용합니다. 사용 범위는 굵기 500–800, 폭 82–100입니다. 한글은 한국어 시스템 글꼴로 표시합니다. Editorial Light의 읽기 지면은 Instrument Serif와 시스템 serif를 사용합니다. 코드와 날짜는 시스템 mono를 사용합니다. [Archivo OFL](../../apps/web/public/fonts/archivo-OFL.txt)과 [Instrument Serif OFL](../../apps/web/public/fonts/instrument-OFL.txt)을 자산 옆에 둡니다. 글꼴을 바꾸면 출처·버전·서브셋 범위를 기록하고 차단 상태에서 제목 줄바꿈과 Portfolio 링크 위치를 확인합니다.
- [SiteChrome](../../apps/web/src/components/SiteChrome.tsx)는 불투명 sticky 헤더, 일반 링크, 현재 위치, 언어·테마, 기존 푸터와 인프라 설명을 제공합니다. 기본 높이는 68px이며 370px 미만에서는 탐색과 설정을 두 줄로 배치합니다. `?lang=en`, 기존 보관 키와 앵커를 보존합니다. 동의 배너는 모든 화면 폭에서 본문 앞의 문서 흐름에 들어갑니다. 푸터에서 다시 열면 포커스가 이동하고 다이얼로그와 동의 설정을 닫을 때 원래 버튼으로 돌아옵니다. 동의와 집계 동작은 [기존 품질·안전 계약](06-quality-and-safety.md)을 따릅니다.

## Home과 Optical

[HomePage](../../apps/web/src/pages/HomePage.tsx)는 이름, 역할, 소개, Portfolio 링크 순서로 시작합니다. 모바일에서 이 콘텐츠가 조형보다 앞에 놓입니다. [HomeIndex](../../apps/web/src/pages/HomeIndex.tsx)는 Portfolio의 층 단면, Lab의 실험 곡선, Writing의 문장선을 표시합니다. 데스크톱에서는 hover와 focus가 같은 도면을 선택하며 모바일에는 각 행의 도면이 있습니다. 행과 장면 건너뛰기는 일반 링크입니다.

### Sculptural Continuity

- [OpticalStage](../../apps/web/src/pages/optical/OpticalStage.tsx)는 V10.1에서 승인한 900px 폭 WebP를 우선 표시합니다. Dark는 Black Chrome, Light는 Brushed Aluminium입니다. Home의 장면 모듈이 연결된 후 포스터가 보일 때 180ms 지연과 디코드를 거쳐 GPU 모듈을 요청합니다.
- [opticalMotion](../../apps/web/src/pages/optical/opticalMotion.ts)에서 네이티브 스크롤 진행을 변형 → 도킹 → 도면 전달로 계산합니다. GL과 SVG가 동일한 세 기준선 좌표를 공유하며 전송 구간에서 겹칩니다. 브라우저는 스크롤과 앵커 탐색을 처리합니다. 되감기·스크롤 복원에서 같은 진행도와 도면을 구성합니다.
- [opticalScene](../../apps/web/src/pages/optical/opticalScene.ts)의 요청 기반 rAF 하나가 DOM CSS 값, GL 제출, SVG 좌표를 갱신합니다. 포인터는 국소 변형과 광원을 바꾸고 짧은 탭은 압력을 주었다가 돌려줍니다. 기존 스프링으로 입력을 감쇠하며 테마는 셰이더 재질을 보간합니다. 플레이트·레이아웃은 크기 변화에서 다시 읽고 프레임마다 React 상태를 갱신하지 않습니다.
- [opticalRenderer](../../apps/web/src/pages/optical/opticalRenderer.ts)는 13,080 삼각형의 메시 한 개, 프로그램 1개, 버퍼 2개를 사용합니다. 제출은 프레임당 1회입니다. Desktop·Tablet 약 505k, Mobile 약 235k 픽셀 및 DPR 1.45/1.6 상한을 적용합니다. 화면 밖·비활성·BFCache에서는 제출을 멈춥니다. 초기화·로드 실패와 context loss는 포스터로 복귀합니다. context가 복원되면 새 자원을 구성하고 일반 이탈에서는 자원을 정리합니다.
- Reduced motion에서는 sticky, GL, 도면 보간을 해제하고 포스터와 정적 색인을 표시합니다. 낮은 뷰포트와 큰 글자에서는 조형이 문서 흐름으로 돌아옵니다. 핵심 텍스트와 링크는 조형 로딩과 독립적으로 렌더링합니다.

### 경로 전환

공통 [styles.css](../../apps/web/src/styles.css)의 cross-document View Transition은 같은 오리진으로 이동할 때 문서 전체를 310ms 사선으로 공개합니다. HTML에서 공통 CSS를 로드해 첫 문서 렌더부터 opt-in합니다. 미지원 환경과 Reduced motion은 기본 탐색을 따릅니다. 개별 요소를 매칭하는 Shared Element Transition은 공통 제목·사진이 실제로 필요해질 때 [Atlas 참고 기준](11-ui-pattern-atlas.md)을 확인합니다.

## Technical Noir Portfolio와 공개 근거

[Portfolio](../../apps/web/src/pages/PortfolioPage.tsx)는 이름과 현재 역할, 주요 성과, 역순 경력, 대표·연결 사례, 사이드 프로젝트와 기술 순으로 구성합니다. [content.json](../../apps/web/src/content.json)의 공개 원문은 회사 및 사례의 상세 영역에 둡니다. 상단 성과에는 정량 비교와 현재 역할의 예약 연동 사례를 함께 둡니다. 배포 단축 수치는 유쾌한프로젝트 경력에서 맥락과 함께 제공합니다. 검증 범위와 출시 여부는 요약에서도 확인할 수 있습니다. 서비스 규모는 개인 성과와 분리하고, 원본 제품 이미지는 사이드 프로젝트에서 한 번씩 사용합니다. 네이티브 상세 요소를 키보드로 열고 닫을 수 있으며, 공개 사례 ID와 기술 도식으로 직접 들어오면 필요한 영역을 펼칩니다. `#experience`, `#stories`, `#projects`, `#skills` 및 Home의 이전 주소는 일반 앵커로 유지합니다.

- 서울거래 범위는 공통 0–700 MB 축을 사용합니다. 동일 Android 기기에서 로그인 후 홈 화면을 비교했고, 재직 중 리빌드는 미출시였습니다.
- Clify 예약의 구조·순서는 공개 설명을 바탕으로 한 개념도입니다. 선택한 포인트 결제·취소 시나리오의 Lab 검증과 그 밖의 경로를 구분합니다.
- 테스트 도형의 8/19→17/19는 선택 오류의 검출 집계입니다. 초기 LCOV 수치는 별도 표시합니다. 두 데이터와 실제 운영 문제의 개선은 각자 검증 근거를 가집니다.
- Celebridog 원본 사진은 기존 공개 홍보 자료입니다. 그래프와 개념도의 핵심 정보는 DOM 텍스트에도 둡니다. 수치가 바뀌면 원본과 [근거 대조 테스트](../../apps/web/test/v8-redesign.test.mjs)를 함께 확인합니다.

## Lab·Writing의 공개 경계

Lab의 색인은 공통 도면 언어를 사용합니다. Writing은 넓은 여백의 읽기 지면을 사용합니다. 목록과 [RecordPage](../../apps/web/src/pages/RecordPage.tsx)는 같은 공개 컬렉션을 읽습니다. [콘텐츠 계약](03-content-and-writing.md)의 frontmatter, `draft:false`, 경로, 원문 언어를 유지합니다. 실제 공개 글 본문이 있을 때만 [RecordMarkdown](../../apps/web/src/pages/RecordMarkdown.tsx)과 `react-markdown`·`remark-gfm` 청크를 요청합니다. 캡션이 있는 단독 이미지, 기술 자료의 폭과 키보드 지역 스크롤을 지원합니다. Markdown이 로드되지 않으면 글 제목·요약·목록 이동이 남습니다.

향후 첫 인라인 실험이 승인되면 Lab의 본문 렌더링 경계에서 `experiment` 펜스의 정확히 한 줄짜리 ID를 고정 등록표로 매핑합니다. 정적 도식과 설명을 먼저 표시하고, 명시적 실행 후에만 등록된 `import()`를 호출합니다. 개별 오류 경계, 지연 로딩, 정지·정리·fallback을 확인합니다. Writing에서는 일반 코드로 유지합니다. 현재 공개 Lab 글은 0건이며 실행 등록표와 프로토타입 샘플은 앱에 포함하지 않습니다.

## 검증과 다음 적용

Node 26에서 저장소의 [Web 검사](06-quality-and-safety.md)와 [출시 전 QA](10-release-qa.md)를 실행합니다. 로컬 Production Build를 Playwright Chrome·WebKit으로 열어 1,440/768/390/320px, 한·영/Light·Dark, 키보드·터치·Reduced motion·실패 모드를 검증합니다. Lab 글 검증은 리포지토리 밖의 격리 복사본에서 임시 공개 표본을 사용합니다. 배포 전에는 실제 iPhone Safari와 Android Chrome에서 확대, 방향 변경, 스크롤 복원, WebGL 재초기화 및 GPU·열·전력을 확인합니다. 브라우저 엔진 모사는 이 실기기 검증을 대신하지 않습니다.

외부 UI 패턴의 명칭·사용 조건·대안을 비교할 때는 [UI Pattern Atlas 참고 기준](11-ui-pattern-atlas.md)을 확인합니다.
