# UI Pattern Atlas 참고 기준

UI Pattern Atlas는 패턴의 이름과 쓰임을 확인할 때 사용한다. Personal Space의 화면·접근성·성능 결정은 [웹 디자인 기준](09-design-system.md)과 실제 페이지의 검증 결과를 따르며, 아래 후보는 구현이나 배포 승인을 뜻하지 않는다.

원본은 커밋 `1303fe47c2d66ef89fb06eae079c0da94f37b606`으로 고정했다. README의 카탈로그 범위, DESIGN의 사이트 지면과 예제의 구분, CONTRIBUTING의 패턴 항목·가이드·구현 관계를 확인했다. 로드맵은 진행 상태를 읽고, 실제 명칭과 분류는 각 `pattern.tsx`, 동작은 `guide.ts`와 컴포넌트 또는 개념 데모를 함께 봤다. 이번에는 판단 근거와 링크를 옮겼으며, 원본 UI 코드·에셋·의존성을 도입하는 작업은 별도로 판단한다. [웹사이트](https://ui-pattern-atlas.pages.dev/) · [README](https://github.com/ydj515/ui-pattern-atlas/blob/1303fe47c2d66ef89fb06eae079c0da94f37b606/README.md) · [DESIGN](https://github.com/ydj515/ui-pattern-atlas/blob/1303fe47c2d66ef89fb06eae079c0da94f37b606/DESIGN.md) · [CONTRIBUTING](https://github.com/ydj515/ui-pattern-atlas/blob/1303fe47c2d66ef89fb06eae079c0da94f37b606/CONTRIBUTING.md) · [MIT](https://github.com/ydj515/ui-pattern-atlas/blob/1303fe47c2d66ef89fb06eae079c0da94f37b606/LICENSE)

[로드맵](https://github.com/ydj515/ui-pattern-atlas/blob/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/catalog/roadmapData.ts) · [분류 모델](https://github.com/ydj515/ui-pattern-atlas/blob/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/model/category.ts)

## 현재 구현에서 유지할 패턴

| Atlas 패턴 | 적용 판단 |
| --- | --- |
| **Progressive Disclosure** · UX laws | Portfolio 부가 설명과 프로젝트 상세가 네이티브 `details`로 열리고 닫힌다. 상세한 맥락을 단계적으로 읽을 때 유용하다. 성과의 조건, 미출시 여부, 실험 범위처럼 모든 독자가 알아야 할 정보는 바로 보이는 캡션이나 본문에 둔다. 브라우저가 펼침 상태와 키보드 탐색을 처리하는 방식을 유지한다. [가이드와 데모](https://github.com/ydj515/ui-pattern-atlas/tree/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/catalog/progressive-disclosure) |
| **Spring** · Motion | 요청에서 Spring Animation으로 부른 패턴의 원본 이름은 **Spring**이다. Home 조형의 위치와 압력이 목표값으로 감쇠하고 안정화되면 프레임을 멈춘다. 스프링은 도중에 새 입력을 받을 때 유용하고, 완료·오류·고정 시간 전환에는 즉시 변경 또는 짧은 CSS easing을 선택한다. 상태는 텍스트나 링크로도 알 수 있게 한다. Atlas는 값이 바뀔 때 React state를 갱신하지만, Home은 렌더러 내부 상태를 유지한다. [가이드](https://github.com/ydj515/ui-pattern-atlas/tree/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/catalog/spring) |
| **Reduced Motion** · Motion | CSS의 `prefers-reduced-motion`과 Optical의 정적 포스터로 반영한다. 대안은 즉시 표시 또는 정보 전달에 필요할 때 이동 없는 짧은 피드백이다. 움직임을 줄여도 정보와 읽는 순서는 유지한다. 최초 설정과 실행 중 변경을 둘 다 확인하며, V9에서 그래픽 초기화 대기 중 설정 변경도 검증했다. [가이드](https://github.com/ydj515/ui-pattern-atlas/tree/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/catalog/reduced-motion) |
| **Editorial Typography** · Typography style | Home·Portfolio의 제목 위계와 Lab·Writing 본문 폭에 적용 중이다. 긴 읽기에는 행길이·행간·한영 줄바꿈을 우선하고, 짧은 조작 라벨에는 시스템 sans를 쓴다. 글꼴 폴백·대비·제목의 실제 텍스트를 유지하고 임의의 고정 줄바꿈을 피한다. [가이드와 데모](https://github.com/ydj515/ui-pattern-atlas/tree/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/catalog/editorial-typography) |
| **Magazine Layout** · Layout | Portfolio는 대표 사례와 보조 사례의 위계, 비대칭 지면과 단일 열 폴백이라는 원리를 이미 사용한다. 이미지와 명확한 대표 콘텐츠가 있는 지면에 어울린다. 동등한 항목은 그리드, 날짜 중심 Writing은 목록이 더 알맞다. DOM 순서와 모바일 시각 순서를 맞추고 증거 이미지는 필요한 설명과 alt를 유지한다. [가이드](https://github.com/ydj515/ui-pattern-atlas/tree/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/catalog/magazine-layout) |

## 개선 근거를 찾을 때 참고할 패턴

| Atlas 패턴 | 사용 조건과 대안 |
| --- | --- |
| **Hybrid Header** · Layout | Atlas는 아래로 읽을 때 숨고 위로 움직이면 나타나는 헤더다. Personal Space의 불투명 sticky 헤더는 화면 방향과 무관하게 남는다. 실제 장문 모바일에서 차지하는 높이가 문제로 확인될 때만 비교한다. 화면 전환, 언어·테마 접근이 중요할 때는 현재 헤더나 작고 고정된 헤더가 알맞다. 검토 시 스크롤 방향 임계값, 헤더의 키보드 초점과 열린 UI, 모션 감소, sticky offset을 확인한다. [가이드](https://github.com/ydj515/ui-pattern-atlas/tree/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/catalog/hybrid-header) |
| **Table of Contents** · Navigation | Portfolio의 실제 사례·섹션 앵커는 이미 목차 역할을 한다. 장문 Lab/Writing에서 소제목을 찾기 어려울 때 현재 위치 표시 `aria-current="location"`, 명명된 nav, 모바일 접기나 정적 목차를 고려한다. 짧은 글은 기본 제목과 링크면 충분하다. 원본 예제는 클릭을 가로채 부드럽게 스크롤하므로 Personal Space에서는 공유 fragment와 뒤로 가기를 지원하는 네이티브 링크를 유지한다. 현재 위치를 추가할 때 스크롤마다 모든 제목을 읽는 구현은 비용을 먼저 확인한다. [가이드와 예제](https://github.com/ydj515/ui-pattern-atlas/tree/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/catalog/table-of-contents) |
| **Lightbox** · Cards and gallery | 현재 프로젝트의 인프라 설명은 일반 모달이며 이미지 라이트박스는 없다. 기술 그림에서 작은 라벨을 읽기 어렵다는 근거가 생기면 확대 링크부터 비교하고, 한 장을 페이지 위에서 보아야 할 때 기존 `dialog`의 Esc·열기/닫기 포커스 계약을 활용한다. 캡션·alt 유지, 여러 장이면 키보드 이동과 순서 안내를 확인한다. 충분히 큰 그림이나 설명이 긴 자료는 본문이나 상세 링크를 유지한다. 원본 고해상도 이미지는 필요 시 로드한다. [가이드](https://github.com/ydj515/ui-pattern-atlas/tree/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/catalog/lightbox) |

## 장문 콘텐츠가 늘어난 뒤 검토할 패턴

| Atlas 패턴 | 사용 조건과 대안 |
| --- | --- |
| **Scroll Progress** · Indicators | Home의 스크롤 값은 조형의 입력이고, 읽기 진행 바는 없다. 끝이 명확한 장문에서 남은 분량 확인이 실제로 필요할 때 목차와 비교한다. 짧은 글·피드·로딩 표시와 혼동되는 곳에서는 기본 스크롤바를 유지한다. 시각 보조라면 `aria-hidden`, 키보드 스크롤은 유지하고 변형 한 속성만 업데이트한다. [가이드](https://github.com/ydj515/ui-pattern-atlas/tree/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/catalog/scroll-progress) |
| **Copy Button** · Buttons | 현재 Markdown 코드·표는 키보드로 스크롤할 수 있고 복사 버튼은 없다. 실행 명령이나 정확하게 옮겨야 할 예제가 쌓이면 검토한다. HTTPS 등 Clipboard API 사용 조건, 명시적 클릭, 이름·성공·실패 상태 알림, 직접 선택 대안을 함께 제공한다. 짧은 일반 문장이나 비공개 값에는 복사 UI를 추가할 근거가 약하다. [가이드](https://github.com/ydj515/ui-pattern-atlas/tree/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/catalog/copy-button) |
| **Shared Element Transition** · Motion | 경로 간 일반 링크에 V11의 310ms 문서 전환을 점진 적용한다. 목록과 상세의 같은 사진·도식이 실제로 공통 요소가 될 때만 비교한다. 두 화면의 대상이 다르거나 탐색이 잦으면 기본 이동을 유지한다. Atlas 예제는 같은 문서 안에서 `startViewTransition`을 호출하므로 Personal Space의 다중 문서 탐색에 그대로 맞지 않는다. 검토한다면 브라우저 지원, 요소 이름의 유일성, 초점 복귀, 즉시 화면 전환 대안, 이미지 스냅샷 비용을 확인한다. [가이드](https://github.com/ydj515/ui-pattern-atlas/tree/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/catalog/shared-element-transition) |
| **Mask Reveal** · Text motion | 읽기 중심 지면에는 도입 근거가 약하다. 짧은 캠페인 제목에서만 선택적으로 비교하고, 긴 한·영 가변 제목과 본문은 정적으로 표시한다. 사용 시 접근 가능한 제목을 한 번만 읽히게 하고 장식 레이어, 한국어 받침, 확대·줄바꿈, Reduced Motion의 즉시 표시와 초기 페인트를 검증한다. 대안은 모션 없는 표시나 짧은 페이드다. [가이드](https://github.com/ydj515/ui-pattern-atlas/tree/1303fe47c2d66ef89fb06eae079c0da94f37b606/src/entities/pattern/catalog/mask-reveal) |
