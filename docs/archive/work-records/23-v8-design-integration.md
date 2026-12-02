# Personal Space V8 로컬 통합 검증

2026-11-29 · 기준 `c8602e2` · Node v26.9.0 · Vite 7.3.7

## 작업 범위

V4–V7에서 승인한 구성을 실제 React 앱에 통합했습니다. Home은 Hybrid와 Optical Architecture, Portfolio는 Editorial Casebook, Lab은 정적 곡면과 공개 목록, Writing은 좁은 읽기 지면을 사용합니다. [현행 디자인·구현 기준](../../guides/09-design-system.md)에 경계를 정리했습니다.

V5의 Portfolio 외부 링크와 V4의 일반 탐색을 실제 앱 계약에 맞췄습니다. 기존 Portfolio 경력·프로젝트·기술 메뉴는 사례 목차로 이동했으며 해시 없이 동작합니다. 대표 사례는 각각의 안정된 해시에서 읽을 수 있습니다. 모바일 동의 배너를 본문 앞에 배치해 CTA와 포커스가 겹치지 않게 했습니다. V4 교차 문서 전환은 보류하고 브라우저 기본 탐색과 이력을 유지했습니다.

[원본 콘텐츠](../../../apps/web/src/content.json), 콘텐츠 수집기, 기존 routes, API·Worker, CI 및 패키지 파일의 diff가 비어 있습니다. 실제 공개 글 수는 0이며, 글 상세는 저장소 밖 복사본의 합성 Fixture로 확인했습니다. V4–V7 보존 ZIP도 무결성 검사를 통과했습니다.

## 검사 결과

| 구분 | 결과 |
| --- | --- |
| Baseline | 23개 테스트, lint·format·content·typecheck·Production Build 통과. 변경 전 4페이지 Desktop/Mobile 8장 캡처. 기본 샌드박스의 redirect 테스트 `listen EPERM`은 허용된 로컬 실행에서 통과했습니다. |
| V8 | 27개 테스트와 Web의 lint·format·content·typecheck·Production Build 통과. 문서 링크 검사와 하네스 테스트 6개 통과. |
| Playwright | Chrome·WebKit 각각 64개 화면 조합. 1,440/768/390/320px × 4페이지 × 한·영 × Light·Dark, 전체 가로 넘침 없음. 200% CSS zoom도 네 페이지에서 확인했습니다. |
| 기존 기능 | CTA, 각 공간 이동과 복귀, Portfolio 앵커·뒤로/앞으로, 언어 바꿀 때 해시 보존, 테마 새로고침, Notes 및 없는 경로, 인프라 다이얼로그 Escape·포커스 복원. 로컬 모의 방문 API에서 동의 전 GET, 수락 POST, 철회 DELETE를 확인했고 Clarity 요청은 0건이었습니다. |
| Portfolio | 같은 축의 메모리 범위 비교와 조건, 예약 연동·동시 취소 전환, 선택한 오류 검출 점 8→17 및 별도 LCOV. 공개 제품 홍보 이미지 로드. |
| Optical | Chrome·WebKit에서 포인터 변형·정착, 역스크롤 0.45→0.95→0.45→0, 화면 밖에서 중단, 컨텍스트 손실 시 포스터와 복구 시 2개 프로그램·3개 버퍼. 일반 이탈 후 프로그램·버퍼 0개. WebGL 미지원·Reduced motion 경로를 두 엔진에서 확인했습니다. Chrome에서 테마 교체 중 재할당 없이 조명을 변경했고 셰이더·청크 오류를 강제해 포스터와 CTA를 확인했습니다. |
| Touch와 개발 모드 | Chrome 390px·DPR 3 기기 모사에서 빠른 탭의 압력 반응, 정착, 가시성 전환 모의 이벤트, Reduced motion 전후 할당 정리를 확인했습니다. Production Build와 Vite 개발 Strict Mode에서 모두 활성 프로그램 2개였습니다. |
| 글 | 실제 앱의 Lab·Writing 빈 목록 및 상세 404를 두 엔진에서 확인했습니다. 격리 콘텐츠 복사본을 두 브라우저에서 열어 Markdown 요소, 720/1,050px 지면, 캡션, 표·코드 키보드 스크롤, 초안 제외, 청크 실패 대체 안내를 확인했습니다. WebKit의 보조 포트 직접 접속은 시간 초과가 발생해, 검증된 로컬 오리진에 Playwright 응답 라우팅으로 격리 빌드를 제공했습니다. |
| 제목 글꼴 | V4 서브셋을 확인해 홈 제목에 필요한 고유 비공백 문자 15개(한)·21개(영)가 모두 매핑됐습니다. Chrome에서 글꼴 요청을 550ms 지연시킨 390/320px × 한·영 조건에서 줄 수와 CTA·조형 위치가 유지됐으며, 사용자 입력 없는 layout-shift 항목 합은 0.0009–0.0023이었습니다. [WOFF2](https://www.w3.org/TR/WOFF2/) · [OpenType cmap](https://learn.microsoft.com/en-us/typography/opentype/spec/cmap) |

## 로컬 성능 관찰

| Vite 출력 | 기준 원본 / gzip | V8 원본 / gzip |
| --- | ---: | ---: |
| 공통 시작 JS | 439.00 / 136.30 kB | 297.73 / 94.24 kB |
| CSS | 24.79 / 5.83 kB | 41.24 / 9.08 kB |
| Home Optical 청크 | — | 10.10 / 4.19 kB |
| 상세 본문 Markdown 청크 | 공통 JS에 포함 | 159.99 / 48.67 kB |

공통 JS·CSS의 gzip 합은 142.13→103.32 kB입니다. Home은 포스터가 보인 뒤 추가 4.19 kB의 JS를 요청합니다. 스타일 맥락과 무관한 Lab·Writing 색인 및 없는 글은 그래픽과 Markdown 청크를 요청하지 않습니다. 제목용 Instrument Serif는 약 15 kB, Home 한글 타이틀용 Gowun은 약 25 kB입니다. Home 초기 테마 포스터 한 장은 약 40–50 kB입니다. Portfolio 홍보 이미지는 기존 R2 URL과 브라우저 lazy load를 사용합니다.

Chrome 로컬 비교에서 같은 두 조건을 반복했습니다. 별도 네트워크 스로틀 없이 Playwright 라우팅을 등록하고, 로컬 모의 방문 API와 같은 뷰포트·언어·테마를 사용했습니다. 아래 수치는 한 번씩 관찰한 LCP 후보입니다.

| 페이지 | Desktop 한국어 Light 이전 → 이후 | Mobile 영어 Dark 이전 → 이후 |
| --- | ---: | ---: |
| Home | 56 → 132 ms | 76 → 92 ms |
| Portfolio | 120 → 80 ms | 100 → 72 ms |
| Lab | 64 → 72 ms | 60 → 44 ms |
| Writing | 48 → 32 ms | 64 → 56 ms |

Home의 이미지와 글꼴이 추가됐습니다. 이전 V8 검사에서 Chrome Desktop의 초기 Long Task 71ms 한 건을 관찰했고 위 최종 8개 비교 조건에서는 재현되지 않았습니다. 해당 태스크의 원인을 분리한 트레이스는 확보하지 않았습니다. 별도 Chrome 모바일 터치 검사에서 521×450 캔버스의 프레임 제출 p50/p95는 16.7/18.3ms였고, 해당 구간의 Long Task 항목은 0건이었습니다. 이 간격은 장치에 실제로 표시된 FPS나 GPU 완료 시간을 측정한 값과 다릅니다.

## 다음 확인

실제 iPhone Safari·Android Chrome, 운영 Preview, OS별 대체 한글 글꼴, 화면 읽기 도구, 브라우저 자체 200% 확대, 모바일 장시간 GPU·열·전력과 BFCache 자원 체류는 미검증입니다. V9에서 Preview를 별도로 승인한 뒤 검증할 범위를 결정합니다. 운영 분석·방문 데이터와 배포 환경에는 접근하지 않았습니다. 별도 Lab 실험 공개 승인도 필요합니다.
