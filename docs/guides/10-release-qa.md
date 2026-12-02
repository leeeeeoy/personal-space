# Personal Space 출시 전 QA

## 로컬 빌드와 회귀 검사

Web은 Node 26, API는 CI와 같은 Node 22를 사용한다. 일반 변경에서는 [기존 Web·API 품질 명령](06-quality-and-safety.md)을 실행한다. 브라우저 시험에는 로컬 합성 방문 API를 제공하는 [QA 서버](../../apps/web/scripts/serve-qa.mjs)를 사용한다.

```sh
npm --prefix apps/web run build
node apps/web/scripts/serve-qa.mjs
```

기본 주소는 `http://127.0.0.1:4197`이다. 서버는 `dist`의 정적 파일과 합성 응답만 제공한다. 방문 API는 메모리와 D1에 집계하지 않는다. Cookie 설정·만료의 응답만 재현하고 Web 프로젝트의 공통 보안 헤더를 사용한다. `--root`에는 검토할 별도 정적 빌드 디렉터리도 지정할 수 있다. 종료는 해당 터미널의 Ctrl+C다.

별도 Playwright CLI 세션에서 실행한다. WebKit은 CLI의 WebKit 브라우저 및 해당 실행 바이너리를 준비한다. 별도 런타임 패키지나 CI 변경은 필요하지 않다.

```sh
playwright-cli -s=release-qa open http://127.0.0.1:4197 --browser=chrome
playwright-cli -s=release-qa run-code --filename apps/web/scripts/browser-regression.cjs
playwright-cli -s=release-qa run-code --filename apps/web/scripts/browser-optical.cjs
playwright-cli -s=release-qa close
```

- **빠른 회귀**는 Web unit·Vite 콘텐츠·URL·동의 검사와 API 로컬 D1 검사를 포함한다.
- **브라우저 회귀**는 기본 경로, 동의 Cookie, 키보드, 언어와 320px/200% 글자 확대를 확인한다. Optical 검사는 실패 대체 화면과 입력·가시성·가역 스크롤·컨텍스트 복구를 별도로 확인한다.
- **확장 QA**는 `browser-optical.cjs` 실행 전에 해당 CLI 세션을 `/?stress=1`로 열어 100번의 탐색, 50번의 테마 변경, 4번의 컨텍스트 손실·복구를 실행한다. Performance trace·시각 캡처·axe 결과는 출시 후보별 증거로 저장소 밖에 남긴다. 자동 비교는 동일 브라우저·화면·캐시 조건에서 반복하며 초기 렌더링과 상호작용을 나눠 기록한다.

## 시각 효과 비용

Cold-cache 기준은 공통 JS gzip 100 kB, CSS gzip 10 kB, Home Optical 지연 청크 합계 gzip 5 kB, Home 초기 폰트와 현재 테마 포스터의 자산 크기 합계 100 kB입니다. Desktop·Tablet Canvas는 약 505k, Mobile은 약 235k 픽셀을 기준으로 확인합니다. 정착과 화면 밖 상태에서는 추가 제출 0회가 기준입니다. Home 외 경로에서 조형 청크 요청이 발생하는지도 확인합니다.

같은 장치·뷰포트에서 이전 앱, 정적 포스터, WebGL, 전체 장면을 비교합니다. 초과가 있다면 추가 비용과 화면 영향을 기록하고 릴리스 판단에 포함합니다. 제출 간격은 브라우저가 GL 명령을 호출한 간격입니다. 실제 화면 주사율과 GPU 처리 시간은 실기기에서 확인합니다.

## iPhone · Android

같은 Wi-Fi에서 Mac의 시스템 설정 → Wi-Fi → 세부사항 → TCP/IP에 표시된 사설 IPv4를 확인한다. 인터페이스가 `en0`인 경우 `ipconfig getifaddr en0`으로도 확인할 수 있다.

```sh
qa_lan_ip="$(ipconfig getifaddr en0)"
node apps/web/scripts/serve-qa.mjs --host "$qa_lan_ip" --port 4197
```

휴대폰에서 `http://<Mac 사설 IPv4>:4197/`을 연다. 연결이 안 되면 같은 Wi-Fi인지, 게스트 Wi-Fi가 기기 간 통신을 막는지, macOS 방화벽이 로컬 Node 수신을 허용하는지 확인한다. 서버는 지정한 사설 IP 한 개에만 바인드한다. 앱은 사설 IP 주소에서 방문 등록을 요청하지 않으므로 동의 UI는 기기에서, 방문 Cookie의 HTTP 계약은 숫자 loopback QA에서 확인한다.

| 기기 | 순서 |
| --- | --- |
| iPhone Safari | 첫 진입의 제목·CTA와 포스터 → 조형 전환. 두 테마·두 언어, 짧은 탭·세로 스크롤·빠른 역스크롤, 화면 회전과 주소창 접힘. 다른 앱 전환·복귀, Home→Portfolio→뒤로/앞으로, 저전력·동작 줄이기, 동의 배너. 사용 중 발열·끊김은 기기 모델·OS·재현 단계와 함께 기록. |
| Android Chrome | 위 경로의 제목·CTA와 테마·언어, 터치·스크롤·회전, 뒤로 가기, 브라우저 기본 글자 크기, 저성능 기기에서 포스터 표시, 몇 분 뒤 끊김이나 체감 발열. |
| 데스크톱 | Safari·Chrome과 가능한 Windows Chrome/Edge. 브라우저 메뉴에서 실제 200% 줌, 키보드·VoiceOver/TalkBack 또는 화면 읽기, 대체 글꼴, 동의 설정과 다이얼로그의 닫기·포커스 복귀. |

탭을 개발자 도구로 볼 때는 iPhone의 Web Inspector를 켠 뒤 Mac Safari의 개발자 메뉴에서 기기를 선택한다. Android는 USB 디버깅을 활성화하고 Mac Chrome의 `chrome://inspect/#devices`에서 해당 탭을 연다. 광고 추적·운영 방문 테스트에는 사용하지 않는다. [Safari Web Inspector](https://webkit.org/web-inspector/enabling-web-inspector/) · [Android Chrome Remote Debugging](https://developer.chrome.com/docs/devtools/remote-debugging/)

BFCache는 Home 콘솔에서 `addEventListener('pageshow', e => console.log('bf-cache', e.persisted, scrollY))`를 등록한 뒤 Portfolio로 이동하고 뒤로 가기를 누른다. 로그 유지가 켜져 있으면 재로드와 구분할 수 있다. Chrome에서는 DevTools Application의 Back/forward cache 패널에서 eligibility와 차단 사유를 확인한다. `persisted:false`만 있었다면 일반 뒤로 가기만 확인한 것이다. 같은 오리진의 다른 탭에서 테마와 동의를 바꾼 뒤 복귀해 테마·스크롤·조형 및 쿠키 만료를 함께 확인한다. [Chrome BFCache 검사](https://developer.chrome.com/docs/devtools/application/back-forward-cache)

## 릴리스와 복구

1. **Production 전**에 로컬 빌드·회귀와 실기기 결과를 기록하고 재현된 출시 차단 결함을 해소한다. 동의 및 집계 검증에는 격리 API와 데이터를 사용한다.
2. main의 필수 품질 검사, Production Web/API 대상과 직전 정상 버전을 확인하고 별도 배포 승인을 받는다. API와 Web을 따로 반영한다면 API의 정상 GET을 확인한 뒤 Web을 이어서 반영한다.
3. **배포 후** 기존 점검 명령을 사용해 페이지·메타데이터·헤더·공개 자산을 읽기 전용으로 확인한다. 장애가 확인되면 영향받은 웹 또는 API의 직전 정상 배포로 돌리고 같은 항목을 재확인한다. Worker 버전과 커밋을 기록한다. 버전 복원이 어렵다면 승인 하에 변경 커밋을 revert하고 기존 릴리스 경로로 반영한다. D1과 R2 변경은 이 후보의 복구 범위에 포함하지 않는다.

실제 적용은 [기존 릴리스 정책](04-migration-plan.md), 변경된 시각·렌더러 동작은 [웹 디자인 기준](09-design-system.md)을 따른다.
