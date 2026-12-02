---
name: personal-space-design
description: Design, implement, or review the actual Personal Space Home, Portfolio, Lab, Writing, and shared React chrome. Use for design tokens, Optical Sculptural Continuity, portfolio evidence, Markdown reading, and browser validation in this repository.
---

# Personal Space 디자인

현재 변경의 경계는 [AGENTS.md](../../../AGENTS.md)를, 실제 지면·토큰·모션·검증 기준은 [Design System](../../../docs/guides/09-design-system.md)을 따른다. 현재 앱의 CSS와 콘텐츠가 구현의 원본이다.

- Home은 이름과 역할을 먼저 소개하고 Portfolio CTA, Split Aperture의 Sculptural Continuity, Interactive Index를 연결한다. 작은 화면에는 소개와 링크가 앞에 놓인다. 조형의 입력 처리는 Home에 두고 GPU 모듈은 화면 안에서 포스터 표시 후에만 요청한다. 모션을 바꾸면 동일 스크롤 진행의 GL→SVG 접점, 역스크롤, Reduced motion, 실패·복구와 비가시 제출 0회를 확인한다.
- Portfolio는 Technical Noir 사례집과 다음 사례 이동을 유지한다. `content.json`과 구체적인 측정 조건을 읽고 화면을 변경한다. 공개 근거에 없는 운영 결과와 비교 데이터를 그리지 않는다.
- Lab은 공개 실험과 기술 기록, Writing은 조용한 읽기 지면이다. [콘텐츠 계약](../../../docs/guides/03-content-and-writing.md)과 원문 언어를 유지한다. 향후 실험은 Lab에서 사용자가 여는 허용 목록 경계를 사용한다. 초안과 시험 글은 실제 사이트 컬렉션에 넣지 않는다.
- [실제 CSS 토큰](../../../apps/web/src/styles.css)을 먼저 확인한다. 내용과 레이아웃을 한·영, 두 테마, 320px 및 확대에서 확인한다. Playwright는 실제 로컬 React 빌드에 연결하고 [출시 전 QA](../../../docs/guides/10-release-qa.md)에 따라 Chrome·WebKit과 실제 기기 결과를 구분한다. 운영 동의나 방문 데이터가 필요한 검증은 로컬 모의 응답을 사용한다.
- 외부 UI 패턴의 명칭·사용 조건·대안이 필요한 경우에만 [UI Pattern Atlas 참고 기준](../../../docs/guides/11-ui-pattern-atlas.md)을 읽는다. 채택 판단에는 현재 프로젝트의 접근성·라우팅·모션 계약을 적용한다.
