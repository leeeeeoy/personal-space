# Personal Space 웹 디자인과 구현 기준

형태는 페이지의 목적을 따릅니다. 공통 프레임·글꼴·토큰·탐색을 사용하고, 정보의 우선순위에 맞게 제목 크기·읽기 폭·여백·모션 강도를 다르게 정합니다. 이 원칙은 설계와 검증에 사용합니다.

## 페이지별 목적과 모션

| 페이지 | 읽기 순서와 표현 | 모션의 역할 |
| --- | --- | --- |
| Home · Impression-first | 이름과 직무, 개인 공간 소개와 Portfolio 링크를 먼저 읽습니다. 연속 곡면 조형과 색인으로 첫인상을 만듭니다. | 포인터에 조형이 반응하고 문서와 함께 스크롤합니다. 핵심 링크는 조형 없이도 사용합니다. |
| Portfolio · Communication-first | 이름과 직무 뒤에 대표 사례와 회사별 경력을 보여줍니다. 사례 상세는 펼쳐 읽고, 회사별 경력은 이어서 읽습니다. | 링크, 포커스, 네이티브 펼침에 사용합니다. 읽기 시작을 지연시키지 않습니다. |
| Lab · Exploration-first | 질문·가설·과정·결과·한계를 공개한 순서대로 탐색합니다. 공개 자료가 없을 때는 실제 빈 상태를 보여줍니다. | 실행 가능한 실험이 콘텐츠일 때 사용합니다. 공통 지면과 글 본문은 정적으로 읽습니다. |
| Writing · Reading-first | 차분한 제목과 읽기 폭에 맞춘 문단, 인용, 링크, 코드·표를 제공합니다. | 공통 탐색과 조작 피드백을 사용합니다. 본문을 스크롤이나 포인터 입력에 맞춰 늦게 표시하지 않습니다. |

새 모션은 사용자의 입력이나 상태를 설명하는 데 필요한 경우 선택합니다. 정적 상태에서도 정보와 탐색이 이어져야 합니다. 공통 경로 전환과 Reduced motion의 기본 탐색을 유지합니다.

## 공통 지면

- [styles.css](../../apps/web/src/styles.css)의 원시 팔레트와 의미 토큰을 사용합니다. Editorial Light `#eaebe7` / `#171d23`, Cinematic Dark `#090b0d` / `#f0f1ef`. Dark의 포인트는 `#e8ff9d`, Light의 포인트는 `#32581c`입니다. Accent, 정보 보조색, Focus, Figure, Code를 별도로 지정합니다. 구분선은 장식입니다. 링크·선택·포커스는 밑줄·굵기·아웃라인으로 함께 전달합니다.
- 프레임 최대 1,360px과 가변 gutter, 읽기 720px, 넓은 Lab 자료 1,050px, Writing 색인 840px. 공통 간격은 4·8·12·16·24·32·48·64px입니다. 사례의 비대칭과 Home의 조형 비율은 각각의 페이지 CSS에 둡니다.
- Home과 주요 제목은 Archivo Variable 라틴 서브셋을 사용합니다. 사용 범위는 굵기 500–800, 폭 82–100입니다. 한글은 한국어 시스템 글꼴로 표시합니다. Editorial Light의 읽기 지면은 Instrument Serif와 시스템 serif를 사용합니다. 코드와 날짜는 시스템 mono를 사용합니다. [Archivo OFL](../../apps/web/public/fonts/archivo-OFL.txt)과 [Instrument Serif OFL](../../apps/web/public/fonts/instrument-OFL.txt)을 자산 옆에 둡니다. 글꼴을 바꾸면 출처·버전·서브셋 범위를 기록하고 차단 상태에서 제목 줄바꿈과 Portfolio 링크 위치를 확인합니다.
- [SiteChrome](../../apps/web/src/components/SiteChrome.tsx)는 불투명 sticky 헤더, 일반 링크, 현재 위치, 언어·테마, 기존 푸터와 인프라 설명을 제공합니다. 기본 높이는 68px이며 370px 미만에서는 탐색과 설정을 두 줄로 배치합니다. `?lang=en`, 기존 보관 키와 앵커를 보존합니다. 동의 배너는 모든 화면 폭에서 본문 앞의 문서 흐름에 들어갑니다. 푸터에서 다시 열면 포커스가 이동하고 다이얼로그와 동의 설정을 닫을 때 원래 버튼으로 돌아옵니다. 동의와 집계 동작은 [기존 품질·안전 계약](06-quality-and-safety.md)을 따릅니다.

## Home과 Fluid Sculpture

[HomePage](../../apps/web/src/pages/HomePage.tsx)에서 이름, 역할, 소개, Portfolio 링크가 즉시 보입니다. 모바일에서는 전부 조형 앞에 둡니다. [HomeIndex](../../apps/web/src/pages/HomeIndex.tsx)는 Portfolio, Lab, Writing의 설명과 링크를 제공합니다. 조형이 문서 흐름으로 화면을 떠난 뒤 같은 배경색의 색인이 이어집니다. 스크롤 고정 구간과 GL→SVG 연결은 종료했습니다.

- [OrganicStage](../../apps/web/src/pages/organic/OrganicStage.tsx)가 실제 조형과 동일한 시점·재질의 테마별 WebP를 표시합니다. 장면 코드는 Home에서만 요청합니다. GPU 모듈은 장면이 보이고 Reduced motion이 꺼진 상태에서 포스터 디코드를 기다린 뒤 요청합니다.
- [stage](../../apps/web/src/pages/organic/stage.ts)는 포인터, 현재 문서 스크롤, 테마를 조형에 전달합니다. 포인터에는 시간 기반 임계 감쇠를 적용합니다. 스크롤은 현재 위치에서 곡면의 깊이와 방향을 결정합니다. 반대 방향으로 돌아가면 이전 스크롤 위치의 형태를 복원합니다. 터치는 네이티브 스크롤을 사용합니다.
- [sculpture](../../apps/web/src/pages/organic/sculpture.ts)는 끊김 없는 단면 메시 1개, 9,248 삼각형과 프레임당 1회 draw를 사용합니다. 조명은 셰이더에서 근사합니다. [motion](../../apps/web/src/pages/organic/motion.ts)은 Canvas 픽셀 수를 지면에 맞춰 약 410k 또는 185k로 제한합니다. 정지하고 보이지 않거나 페이지가 일시 중단됐을 때 제출을 멈춥니다.
- WebGL을 사용할 수 없거나 컨텍스트를 잃으면 포스터로 복귀합니다. 컨텍스트가 복원되면 보이는 상태에서 다시 그립니다. Reduced motion은 포스터와 같은 DOM 콘텐츠를 표시합니다. V11 광학 코드와 해당 전용 QA는 비교 기준으로 보존합니다.

### 경로 전환

공통 [styles.css](../../apps/web/src/styles.css)의 cross-document View Transition은 같은 오리진으로 이동할 때 200ms 페이드를 사용합니다. HTML에서 공통 CSS를 로드해 첫 문서 렌더부터 opt-in합니다. 미지원 환경과 Reduced motion은 기본 탐색을 따릅니다. 개별 요소를 매칭하는 Shared Element Transition은 공통 제목·사진이 실제로 필요해질 때 [Atlas 참고 기준](11-ui-pattern-atlas.md)을 확인합니다.

## Portfolio와 공개 근거

[Portfolio](../../apps/web/src/pages/PortfolioPage.tsx)는 이름과 직무·대표 사례·회사 경력·프로젝트·기술·연락처 순으로 구성합니다. 한·영 문안은 [content.json](../../apps/web/src/content.json)에 둡니다. 예약 재시도, PostgreSQL 테스트, 알림 재시도는 대표 사례로 제공합니다. 나머지 업무는 회사별로 묶고, 관련된 항목을 같은 소제목 아래 배치합니다. 검사 통계와 FAV 키오스크는 유쾌한프로젝트 경력에 포함합니다. 사례를 펼치기 전에 당시 제약, 선택한 방법과 확인 결과를 읽을 수 있습니다. 네이티브 `details`에서는 판단 근거와 확인한 내용·범위를 먼저 읽고, 그 뒤에 구현과 기여를 확인할 수 있습니다. 요약과 도식은 일상적인 표현을 우선하고, 구현에 필요한 기술 이름은 본문에 남깁니다. 850px을 넘는 화면에서는 예약 도식을 요약 옆에 두고, 나머지 도식과 모바일의 예약 도식은 펼침 안에서 사례 본문과 함께 제공합니다.

사례의 도식은 공개 가능한 개념과 가상 예시로 구성하며 핵심 정보는 DOM 텍스트에 넣습니다. 서비스 규모는 개인 성과와 구분합니다. 공개가 보류된 수치와 내부 증거 문서는 웹 소스와 정적 자산에서 제외합니다. `#experience`, `#stories`, `#projects`, `#skills`와 기존 사례 ID를 유지하며, 대표 사례 ID로 직접 들어오면 해당 상세를 열고 펼침 컨트롤로 포커스를 옮깁니다. `#reporting`과 `#fav`는 유쾌한프로젝트 경력의 각 업무로 연결됩니다. Celebridog의 기존 ID는 사이드 프로젝트로, 서울거래의 기존 ID는 회사 경력으로 연결됩니다.

## Lab·Writing의 공개 경계

Lab의 색인은 공통 도면 언어를 사용합니다. Writing은 넓은 여백의 읽기 지면을 사용합니다. 목록과 [RecordPage](../../apps/web/src/pages/RecordPage.tsx)는 같은 공개 컬렉션을 읽습니다. [콘텐츠 계약](03-content-and-writing.md)의 frontmatter, `draft:false`, 경로, 원문 언어를 유지합니다. 실제 공개 글 본문이 있을 때만 [RecordMarkdown](../../apps/web/src/pages/RecordMarkdown.tsx)과 `react-markdown`·`remark-gfm` 청크를 요청합니다. 캡션이 있는 단독 이미지, 기술 자료의 폭과 키보드 지역 스크롤을 지원합니다. Markdown이 로드되지 않으면 글 제목·요약·목록 이동이 남습니다.

향후 첫 인라인 실험이 승인되면 Lab의 본문 렌더링 경계에서 `experiment` 펜스의 정확히 한 줄짜리 ID를 고정 등록표로 매핑합니다. 정적 도식과 설명을 먼저 표시하고, 명시적 실행 후에만 등록된 `import()`를 호출합니다. 개별 오류 경계, 지연 로딩, 정지·정리·fallback을 확인합니다. Writing에서는 일반 코드로 유지합니다. 현재 공개 Lab 글은 0건이며 실행 등록표와 프로토타입 샘플은 앱에 포함하지 않습니다.

## 검증과 다음 적용

Node 26에서 저장소의 [Web 검사](06-quality-and-safety.md)와 [출시 전 QA](10-release-qa.md)를 실행합니다. 로컬 Production Build를 Playwright Chrome·WebKit으로 열어 1,440/768/390/320px, 한·영/Light·Dark, 키보드·터치·Reduced motion·실패 모드를 검증합니다. Lab 글 검증은 리포지토리 밖의 격리 복사본에서 임시 공개 표본을 사용합니다. 배포 전에는 실제 iPhone Safari와 Android Chrome에서 확대, 방향 변경, 스크롤 복원, WebGL 재초기화 및 GPU·열·전력을 확인합니다. 브라우저 엔진 모사는 이 실기기 검증을 대신하지 않습니다.

외부 UI 패턴의 명칭·사용 조건·대안을 비교할 때는 [UI Pattern Atlas 참고 기준](11-ui-pattern-atlas.md)을 확인합니다.
