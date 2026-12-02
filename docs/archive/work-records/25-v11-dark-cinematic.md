# Personal Space V11 Dark Cinematic 통합

2026-12-01 KST · 기준 Git `c8602e2`의 V9 작업 트리 · 로컬 Production Build

V10.1의 Candidate A를 실제 React 앱에 통합했다. 출시 판단에는 두 가지 성능 예산 초과와 실기기에서의 확인이 남아 있다. 현재 빌드는 로컬 검토용이다.

## 통합과 화면 차이

- Home은 기존 이름과 양쪽 언어의 소개를 사용한다. 작은 화면에서 이름·직함·소개·Portfolio 링크가 Split Aperture에 앞선다. 기존 경로, 한·영 및 시스템 테마, 사이트 푸터와 컨트롤은 공통 프레임에 맞췄다.
- V10.1의 제목 축, Black Chrome·Brushed Aluminium과 포스터를 사용했다. 반응형 탐색·소개 길이와 개인정보 동의 배너를 실제 앱 상태에서 함께 다뤘다. Portfolio는 원본 수치와 비교 조건을 사용한다. Lab과 Writing의 공개 글은 각각 0건이다.
- 1440×900과 390×844에서 V9·V10.1·V11 첫 화면을 Chrome으로 캡처했다. V10.1과 V11의 스크롤 장면 거리는 각각 387px과 186px로 일치했다. 기준점은 조형의 동일 상대 위치다. 1440px의 포인터 좌표는 동일했고, 390px에서 실제 앱의 소개 영역과 간격으로 탭 위치는 x −4px, y −18px 이동했다.
- [장면 수학](../../../apps/web/src/pages/optical/opticalMotion.ts)과 [스케줄러](../../../apps/web/src/pages/optical/opticalScene.ts)가 CSS, GL, SVG를 갱신한다. 초기 촬영에서 도킹 전 남는 두 줄이 보였다. V11은 기준선 공개 구간을 92.5–98.5%에 맞추고 도킹 끝의 GL 단면을 얇게 잡았다. 96%에서 도킹 보간 0.998, GL 불투명도 0.285, SVG 0.654를 기록했다. 역스크롤로 53%에 복귀한 화면은 비교한 브라우저에서 같은 JPEG로 캡처됐다.
- 지원 Chrome에서 310ms 사선 문서 전환을 확인했다. 화면을 44ms에서 멈췄을 때 이전 Home 캔버스가 사선 아래 브라우저 스냅샷에 남았다. 공통 CSS를 HTML에서 처음부터 불러오도록 하여 Vite 개발 모드의 전환 opt-in 경합을 해결했다. 짧은 화면·큰 글자·Reduced motion에서는 고정 구간이 해제된다. [현재 디자인 기준](../../guides/09-design-system.md)

## 비용

| V9 예산 | V9 | V11 |
| --- | ---: | ---: |
| 공통 JS gzip ≤100 kB | 94.76 kB | 92.69 kB |
| 공통 CSS gzip ≤10 kB | 9.09 kB | **10.47 kB** |
| Optical 지연 합계 gzip ≤5 kB | 4.16 kB | **6.56 kB** |
| 테마별 초기 폰트+포스터 ≤100 kB | Dark 80.09 kB / Light 90.49 kB | Dark 78.15 kB / Light 70.94 kB |
| Desktop 505k / Mobile 235k canvas 픽셀 | 437,265 / 234,450 | 504,686 / 234,738 |
| 정착 및 화면 밖 추가 제출 | 0 / 0 | 0 / 0 |

gzip은 동일 Node zlib로 정적 파일을 압축한 크기다. 폰트·포스터는 WebP·WOFF2 파일 크기의 합이다. V10.1에서 가져온 Archivo Variable은 90,096 B에서 45,776 B로 줄이고 [OFL](../../../apps/web/public/fonts/archivo-OFL.txt)을 보존했다. V11은 렌더러 3.08 kB, 장면·SVG 3.48 kB다. Portfolio·Lab·Writing에서 두 청크의 요청은 발견되지 않았다. CSS 추가 비용에는 Hero와 색인, 읽기 지면 및 사례 배치가 포함된다.

동일 머신의 Chrome 158에서 Cold cache, 한국어 Dark, Desktop 1440×900과 Mobile 390×844 DPR 2로 각 조건을 3회 재었다. LCP 중앙값의 Desktop/Mobile은 V9 124/112ms, 정적 포스터 104/96ms, GL 104/108ms, 전체 108/100ms였다. GL 비교는 CSS 변수와 SVG 좌표 쓰기를 계측에서 억제했다. 두 V11 동적 조건에는 같은 장면 계산이 있다. Desktop 브라우저 제출 간격 중앙값 16.7ms, p95는 GL 17.5ms, 전체 17.4ms였다. 모바일 실기기 주사율과 GPU 시간은 이 시험에서 측정할 수 없다.

Desktop 초기 Layout 이벤트는 V9 대표 트레이스에서 64.73ms와 후속 66.36ms로 관찰됐다. V11 전체 대표 트레이스의 최대는 48.19ms였다. 전체 장면의 움직임 구간 스타일 재계산 누적 중앙값은 69.85ms였고 GL 쓰기 비교에서는 0.49ms였다. 초기 레이아웃과 동작 중 스타일 비용 모두 릴리스에서 살핀다. 대표 4× CPU, 80ms RTT, 1.5Mbps 조건의 V9/정적/전체 LCP는 2732/2668/2728ms였고 전체 시작 구간에 Long Task 52ms가 한 번 관찰됐다. 브라우저 시뮬레이션과 표본 수의 한계를 적용한다.

## 검증과 릴리스

- Node 26 Web 테스트 31개, 콘텐츠 검사, lint, format, 타입 검사, Vite Production Build. 동결한 API와 같은 소스·lockfile의 Node 22 격리 테스트 17개와 타입 검사.
- Chrome과 Playwright WebKit에서 경로, 언어, 테마, 동의 포커스와 합성 쿠키 회귀를 검증했다. Chrome 핵심 화면은 1,440/768/390/320px의 16조합, WebKit은 주로 390px 4조합과 1440px 모션이다. 320px 루트 글자 200%, 좁은 화면·가로 화면, 폰트 차단, Reduced motion, WebGL 및 청크 실패와 초기 context loss를 확인했다.
- Chrome 반복 시험은 100회 진입, 50회 테마 변경, 4회 컨텍스트 복원과 5초 정지 구간 추가 제출 0회를 확인했다. 격리 브라우저에서는 320px의 합성 Lab·Writing 상세에만 Markdown을 요청했고 표·코드를 키보드로 스크롤할 수 있었다.
- Chrome BFCache에서 같은 문서와 스크롤 165px, 모의 동의 철회와 쿠키 만료를 확인했다. 실제 WebKit 엔진의 뒤로 가기는 검증했다. 이 실행에서 WebKit의 `pageshow.persisted`는 false였다.
- iPhone Safari와 Android Chrome의 주소창·회전·시스템 텍스트 확대·저전력·GPU 발열, 실제 브라우저 200% 확대와 화면 읽기는 남아 있다. [출시 전 QA](../../guides/10-release-qa.md) 순서로 확인한다. CSS와 Optical 예산을 다시 평가하고, 승인된 Preview에서만 Access·CSP·정적 자산·Worker 경로와 롤백 기준을 확인한다.
