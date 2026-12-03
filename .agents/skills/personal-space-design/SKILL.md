---
name: personal-space-design
description: Design, implement, or review the actual Personal Space Home, Portfolio, Lab, Writing, and shared React chrome. Use for design tokens, Optical Sculptural Continuity, portfolio evidence, Markdown reading, and browser validation in this repository.
---

# Personal Space 디자인

현재 변경의 경계는 [AGENTS.md](../../../AGENTS.md)를, 실제 지면·토큰·모션·검증 기준은 [Design System](../../../docs/guides/09-design-system.md)을 따른다. 현재 앱의 CSS와 콘텐츠가 구현의 원본이다. 형태는 페이지의 목적을 따른다. 타이포그래피, 정보 밀도, 모션은 각 페이지의 역할에 맞춰 정한다.

- **Home · Impression-first.** 이름과 역할을 먼저 소개하고 Portfolio CTA, Split Aperture의 Sculptural Continuity, Interactive Index를 연결한다. 작은 화면에는 소개와 링크가 앞에 놓인다. 조형의 입력 처리는 Home에 두고 GPU 모듈은 화면 안에서 포스터 표시 후에만 요청한다. 모션을 바꾸면 동일 스크롤 진행의 GL→SVG 접점, 역스크롤, Reduced motion, 실패·복구와 비가시 제출 0회를 확인한다.
- **Portfolio · Communication-first.** 역할·경력·검증 범위를 먼저 읽게 한다. 긴 설명과 도식은 네이티브 `details`로 펼쳐 읽고, 해시·키보드·현재 읽기 위치를 검증한다. `content.json`의 측정 조건과 기여 범위를 보존한다.
- **Lab · Exploration-first.** 공개 실험의 질문과 결과를 탐색한다. Lab 콘텐츠의 모션은 실제 실험에서만 사용하고, 실행은 사용자가 여는 허용 목록 경계를 따른다.
- **Writing · Reading-first.** 본문 폭, 문단 위계, 링크·인용·코드·표의 가독성을 확인한다. 읽기 시작을 늦추는 본문 효과를 추가하지 않는다.
- Lab·Writing은 [콘텐츠 계약](../../../docs/guides/03-content-and-writing.md)과 원문 언어를 유지한다. 시험 글은 격리 QA에서만 사용한다.
- [실제 CSS 토큰](../../../apps/web/src/styles.css)을 먼저 확인한다. 내용과 레이아웃을 한·영, 두 테마, 320px 및 확대에서 확인한다. Playwright는 실제 로컬 React 빌드에 연결하고 [출시 전 QA](../../../docs/guides/10-release-qa.md)에 따라 Chrome·WebKit과 실제 기기 결과를 구분한다. 운영 동의나 방문 데이터가 필요한 검증은 로컬 모의 응답을 사용한다.
- 외부 UI 패턴의 명칭·사용 조건·대안이 필요한 경우에만 [UI Pattern Atlas 참고 기준](../../../docs/guides/11-ui-pattern-atlas.md)을 읽는다. 채택 판단에는 현재 프로젝트의 접근성·라우팅·모션 계약을 적용한다.
