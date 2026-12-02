# Personal Space V9 출시 후보 검증

2026-11-29~30 KST · 기준 Git `c8602e2` · 동결한 V8 작업 트리와 V9 비교

**CONDITIONAL GO.** 로컬 출시 후보에서 재현한 P1 수정과 주요 기능 회귀를 확인했다. 실제 기기와 승인된 Preview를 거친 뒤 Production 여부를 판단한다. 이번 작업의 원격 배포·push·PR은 없다.

## 독립 리뷰 결과

Standards와 Spec을 동결한 V8 스냅샷에서 독립적으로 읽고, 별도 Security 검토에서 방문 쿠키·동의 계약과 클라이언트 공개 경계를 추적했다. P0는 검토 범위에서 발견되지 않았다.

### Standards

| 중요도 | 위치·발생 조건 | 영향과 수정·검증 |
| --- | --- | --- |
| P2 | [OpticalStage](../../../apps/web/src/pages/optical/OpticalStage.tsx) · 조형이 움직이는 중 문서 가시성이 유지된 채 창이 blur됨 | V8 effect 모사에서 RAF가 계속 그렸다. 포커스 상실에서 예약을 멈추고 복귀할 때 크기와 진행도를 다시 읽도록 수정했다. Chrome·WebKit 모의 blur/focus에서 중단과 재개를 확인했다. |
| P3 | [OpticalStage](../../../apps/web/src/pages/optical/OpticalStage.tsx) · 활성 WebGL → Reduced Motion → 일반 이탈 | V8은 프로그램과 버퍼를 먼저 폐기한 뒤 실제 컨텍스트에 대한 해제 수단을 잃었다. 컨텍스트와 렌더러 수명을 분리하고, 일반 이탈·초기화 실패에도 포스터와 자원 정리를 지킨다. 실제 API 호출 계측에서 복구 후 프로그램 2·버퍼 3과 종료 시 정리를 확인했다. |
| P2 | [OpticalStage](../../../apps/web/src/pages/optical/OpticalStage.tsx) · 화면 크기와 관계없이 DPR 변경 | CDP에서 390×844의 DPR만 1→3으로 바꾸면 캔버스가 이전 346×299에 머물렀다. 해상도 이벤트를 구독하고 매 제출에서 최신 DPR로 계산한다. CDP가 이벤트를 내지 않은 경우에도 다음 입력 프레임은 521×450, DPR 1 복귀 뒤 346×299를 확인했다. 무입력 중 폴링은 없다. |
| P3 | [App](../../../apps/web/src/App.tsx) · 개발 Strict Mode에서 해시 없는 오래된 세션 이동 | 첫 effect가 키를 지운 뒤 스크롤 예약이 취소됐다. 실행된 RAF 안에서 키를 소비하며, 개발 서버에서 `skills`로 이어지는 Home 이전 주소를 확인했다. |
| P3 | [PortfolioPage](../../../apps/web/src/pages/PortfolioPage.tsx) · 향후 원본 배열 재정렬 | 사례 ID가 배열 순서에 의존한다. 현재 두 언어의 원본과 도표 조건은 테스트와 일치한다. 사례 추가나 순서 변경 시 식별 근거를 확인하도록 유지보수 항목에 남겼다. |

### Spec

| 중요도 | 위치·발생 조건 | 영향과 수정·검증 |
| --- | --- | --- |
| P1 | [공통 CSS](../../../apps/web/src/styles.css) · 1024×700, 동의 미선택 상태에서 Portfolio 사례 링크로 Tab | 고정 배너가 링크 초점을 가렸다. 모든 폭에서 배너를 문서 흐름에 배치하고 동의 선택 시 시작 위치 또는 재개한 버튼으로 초점을 돌린다. Chrome·WebKit 키보드 경로에 배너 겹침 검사를 추가했다. |
| P1 | [Portfolio CSS](../../../apps/web/src/pages/portfolio.css) · 320px과 루트 글꼴 200% | V8에서 한국어 43px, 영어 174px의 가로 넘침이 관찰됐다. 큰 제목의 폭과 긴 단어 줄바꿈을 좁은 화면에 맞췄다. 두 브라우저의 네 페이지×두 언어에서 가로 넘침 없이 통과했다. 실제 브라우저 줌은 별도 확인이 필요하다. |
| P2 | [SiteChrome](../../../apps/web/src/components/SiteChrome.tsx) · `#quality`에서 경력으로 이동한 뒤 언어 전환 또는 링크 복사 | 스크롤만 이동하고 주소는 이전 사례를 가리켰다. 기존 섹션 ID를 네이티브 fragment 링크로 연결했고, 검색 파라미터와 해시 유지, 이전 Home legacy fragment, 개발 Strict Mode를 확인했다. 브랜드의 접근 가능한 이름에도 화면에 보이는 이름을 포함했다. |
| P2 | [RecordPage](../../../apps/web/src/pages/RecordPage.tsx) · 영어 UI에서 원문이 한국어인 글 | 원문은 그대로지만 콘텐츠 언어를 명시할 필드가 없다. 현재 공개 글은 0개다. 첫 다국어 게시 전 명시적인 글 언어와 스크린리더를 확인한다. |

### Security와 개인정보

- **P1 · BFCache 복귀의 오래된 동의 상태.** [analytics.ts](../../../apps/web/src/analytics.ts)와 [App](../../../apps/web/src/App.tsx)이 `persisted` 복귀에서 동의와 테마를 다시 확인한다. 실제 Chrome 복귀에서 문서 식별자가 같았고 스크롤 165→165, 테마 갱신과 Clarity 모의 `stop` 호출을 관찰했다. 다른 탭의 철회 후 새 POST는 없었다. Clarity 실제 외부 수집은 시험하지 않았다.
- **P1 · 철회 실패를 같은 문서에서 재시도하지 않음.** [visits.ts](../../../apps/web/src/visits.ts)가 실패한 응답을 성공으로 저장하지 않고 복귀 또는 연결 회복에 다시 만료를 시도한다. V8 실패 고정은 독립 모의 검증에서 재현했고, V9 단위 검사에서 503→204→GET을 확인했다.
- **P2 · 거절 뒤 매 문서 DELETE 반복.** 동일 출처 Web Locks가 쿠키 변경을 직렬화한다. 성공한 만료만 기억하며 POST 전에 무효화한다. 브라우저 두 엔진에서 모의 POST 1건·DELETE 1건 뒤 7개 문서 이동은 조회만 수행했다. Web Locks 또는 저장소가 없으면 보수적으로 다시 만료할 수 있다. Worker API, Origin 정책, D1 저장 계약은 유지한다.
- **P2 · Hono 런타임 권고.** API의 Hono를 4.13.13→4.13.23으로 올렸다. Web과 API의 업데이트 후 lockfile audit는 모두 보고된 취약점 0건이었다. 여러 권고에 해당하는 버전 범위를 확인했으며 사이트에서 악용 가능하다고 단정하지 않는다. 격리 복사본의 Node 22 타입 검사와 격리 D1 포함 17개 검사를 통과했다. [Hono 공개 권고 중 라우터 항목](https://github.com/advisories/GHSA-h7mg-cq63-vhpq)
- Markdown의 raw HTML 비활성, 위험한 URL 기본 필터, 외부 새 탭의 격리, 빌드의 명시적 공개 필터를 소스와 합성 글로 확인했다. Production Build에서 기존 테스트 fixture와 초안 표식이 없었다. 신규 광학·Markdown 청크와 폰트는 같은 출처다. 기존 `script-src`는 Report-Only이며 Cloudflare edge 주입과 Preview Access는 승인된 Preview에서 다시 확인한다.

## 회귀와 수명

- **기준과 최종 빌드.** Node 26의 동결 V8 27개 테스트와 빌드, V9 30개 테스트와 lint·format·content·typecheck·Production Build 확인. 문서 링크와 하네스 6개 검사. Web Wrangler dry-run을 로컬에서 실행했다.
- **경로와 접근성.** Chrome·WebKit에서 각 8개 경로와 8개 확대 조건. 기존 Notes, 404 화면, `/?lang=en#projects`, 언어·해시·실제 링크, 동의와 포커스를 확인했다. axe-core 4.11.1에서 V8/V9 네 페이지의 두 테마와 V9 인프라 다이얼로그를 확인했으며 선택한 태그에서 위반 0건이었다. 자동 검사 결과와 실제 화면 읽기 경험은 별개다.
- **SEO.** Chrome 독립 비교에서 `c8602e2`와 V8의 12개 진입 주소에서 JS 실행 후 제목, 설명, canonical, OG, locale, robots, JSON-LD가 일치했다. V9에서는 경로와 대표 메타데이터를 다시 확인했다. 운영의 공개 GET으로 Home·Portfolio·Lab·Writing·Notes HTML, robots·sitemap을 읽었다. 운영의 방문·동의 흐름은 건드리지 않았다. 콘텐츠 원본, 콘텐츠 수집기, Worker 설정 및 CI 정책은 기준과 같다.
- **Optical.** Chrome 확장 검사에서 진입·이탈 100회, 테마 50회, 컨텍스트 4회 복구, 역방향 스크롤 0.45→0.95→0.45→0, 정착한 뒤 5초간 추가 그리기 0을 확인했다. WebKit에서 일반 경로와 컨텍스트 복구를 확인했다. Chrome에서 실제 모사 터치와 개발 Strict Mode, 초기 청크 지연 중 이탈·테마·Reduced Motion 변경 및 청크·셰이더 실패에서 포스터를 확인했다. 렌더러는 Texture나 Framebuffer를 직접 할당하지 않는다. 계측한 프로그램·버퍼 수와 GPU 메모리는 다른 지표다.
- **BFCache.** 초기 Playwright 경로에서 Chrome과 WebKit 모두 `persisted:false`였다. 기본 BFCache 비활성 인자를 제외한 별도 Chrome과 재검증되는 로컬 HTML 응답에서는 `persisted:true`를 재현했다. 이전 환경의 제한이 단일 원인이라고 단정하지 않는다. 같은 로컬 캐시 조건에서도 Playwright WebKit은 새 문서를 로드했고 Home 스크롤 위치는 0으로 돌아왔다. Safari 실기기에서 실제 캐시 적중과 미적중 경로의 복귀 위치를 확인한다.

## 성능

Chrome 158.0.8127.38, 동일 Mac, 데스크톱 1,440×900 한국어 Light와 모바일 모사 390×844 DPR 3 영어 Dark. 각 빌드·화면별 준비 1회, 본 측정 6회. 캐시 비활성, CPU/네트워크 스로틀 없음, 합성 방문 API, V8/V9 순서를 교대로 실행했다.

| 측정 | V8 | V9 |
| --- | ---: | ---: |
| Desktop Home LCP 중앙값 [범위] | 118 [108–120] ms | 112 [108–116] ms |
| Mobile Home LCP 중앙값 [범위] | 62 [56–72] ms | 68 [64–72] ms |
| Desktop Long Task 발생 | 5/6회 | 6/6회 |
| Mobile Long Task 발생 | 0/6회 | 0/6회 |
| 공통 JS / CSS gzip | 94.24 / 9.08 kB | 94.76 / 9.09 kB |
| Optical / Markdown 청크 gzip | 4.19 / 48.67 kB | 4.16 / 48.67 kB |

V8의 71ms 관찰은 반복 조건에서 재현됐다. 첫 CDP 캡처에서 V8의 최대 JS 콜백 75.1ms 안에 Layout 66.2ms가 있었고, WebGL 컨텍스트·컴파일·링크의 합은 별개로 약 4ms였다. V9는 최초 크기를 ResizeObserver에서 받아 effect의 즉시 DOM 읽기를 제거했다. 최종 트레이스에서 V9 최대 Layout은 61.6ms이고 Desktop의 Long Task는 여전히 발생했다. 브라우저 초기 Layout 자체나 LCP가 유의하게 개선됐다고 판단할 근거는 부족하다.

390px 터치 모사 제출 간격은 한 실행에서 p50 16.7ms, p95 17.1ms였다. 이는 브라우저 호출 타이밍이며 GPU 처리·실제 화면 FPS와 다르다. Dark 조형은 모사 화면에서 형태를 확인했고 셰이더와 포스터 색은 유지했다. 실제 기기의 낮은 밝기에서 가독성을 다시 확인한다.

검토 예산은 공통 JS ≤100 kB gzip, CSS ≤10 kB gzip, Optical ≤5 kB gzip, Home 초기 폰트·포스터 합 ≤100 kB, 현재 Desktop/Mobile Canvas 픽셀 상한 유지, 정착·비가시 상태의 추가 제출 0회다. 로컬 LCP와 Long Task는 환경을 고정해 비교하고 변동성이 있는 시간 수치는 CI 실패 조건으로 사용하지 않는다.

## 출시 조건과 참고 문서

[iPhone·Android·Desktop 체크리스트와 실행 방법](../../guides/10-release-qa.md)을 참고한다. 실제 iPhone Safari와 Android Chrome, 화면 읽기·브라우저 자체 확대·OS별 대체 글꼴, 장시간 열·전력·GPU 메모리를 이번에 완료하지 못했다. Preview Access와 실제 Worker 연결을 확인할 승인도 남아 있다. V9는 Web과 API 잠금 파일을 바꿨으므로 Preview와 Production 대상 및 이전 정상 버전을 각각 확인해야 한다.

UI Pattern Atlas에는 참고 문서와 스킬 링크만 추가했다. 원본 패턴 12개의 정확한 명칭과 현행 채택·개선 후보·장문 콘텐츠 이후 검토 조건은 [Atlas 참고 기준](../../guides/11-ui-pattern-atlas.md)에 있다.
