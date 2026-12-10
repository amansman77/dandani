# Android 1.1.0 비공개 테스트 업로드 점검표

## Problem 1-Pager

- **Context** — Android 앱 `com.yetimates.dandani`의 비공개 테스트에 1.1.0(23)을 준비한다.
- **Problem** — 서명 키가 교체됐고, 기존 Play 릴리스는 타겟 API 정책에 걸려 있다. 기존 앱 콘텐츠 선언은 새 버전의 데이터 처리와 대조가 필요하다.
- **Goal** — 현재 소스에서 서명된 AAB를 재현하고, 비공개 테스트 전 선언과 정책 상태를 확인할 수 있게 한다.
- **Non-Goals** — 앱·Worker 기능 변경, Play Console 변경, 스토어 제출과 배포.
- **Constraints** — 새 키는 2026-12-06 22:44 KST부터 유효하다. Play 업로드는 대표 승인 후 진행한다.

## 서명 파일 준비

- [ ] [출시 준비 계획의 업로드 키 절](0020-store-release-readiness-2026-12.md#업로드-키-2026-12-04-교체-요청)에서 키 위치, 키체인 항목과 iCloud Drive 암호화 백업을 확인한다.
- [ ] JDK 21의 `JAVA_HOME`, Android SDK의 `ANDROID_HOME`, SDK 플랫폼 36과 npm 의존성을 준비한다. 깨끗한 작업 트리에서 아래 사전 점검을 실행한다. 유효 시각 전에도 버전·SDK 설정을 점검할 수 있다.

  ```sh
  bash -n frontend/android/build-aab.sh
  bash frontend/android/build-aab.sh --dry-run
  bash frontend/android/test-build-aab.sh
  ```

- [ ] 유효 시각부터 `bash frontend/android/build-aab.sh`를 실행한다. 기본 키스토어는 `~/Library/Application Support/yetimates/keys/dandani-upload.jks`이며, 다른 경로에 복구했다면 `DANDANI_AAB_KEYSTORE`에 절대 경로를 지정한다. PKCS12의 `upload` 별칭과 저장소·키의 공통 암호를 사용한다. 암호는 macOS 키체인 `dandani-upload-key`(계정 `dandani`) 또는 실행 환경의 `DANDANI_AAB_STORE_PASSWORD`에서 받는다.
- [ ] 스크립트가 출력한 AAB 경로와 SHA-256을 기록한다. 스크립트는 키스토어 인증서와 AAB 서명 인증서를 새 공개 업로드 인증서의 전체 SHA-256과 대조한다. Play Console의 **앱 서명 → 업로드 키 인증서**에서도 전체 지문을 확인한다.
- [ ] 재시도 전. 강제 종료로 `frontend/android/build/aab-release.lock`이 남으면 실행 중인 빌드가 없는지 확인한 뒤 빈 잠금 디렉터리를 제거한다.

서명 암호 전달은 무시된 `keystore.properties`를 임시 생성하는 방식과 Gradle 프로세스 환경에만 전달하는 방식을 비교했다. 전자는 기존 설정을 재사용하지만 강제 종료 시 비밀번호 파일이 남을 수 있다. 후자는 Gradle 설정에 작은 분기가 필요하며 프로세스 환경 접근 권한의 영향을 받는다. 이 절차는 후자를 사용한다.

## Play Console 앱 콘텐츠

2026-12-04 출시 계획에 따르면 기존 선언 11개는 2025-12-13~15에 마지막으로 갱신됐다. 아래는 변경된 동작을 기준으로 정리한 검토 목록이다. 실제 선언 이름, 답변, 갱신 의무는 콘솔의 **주의 필요** 및 **조치 완료** 탭에서 대조한다. [Google Play 심사 준비 도움말](https://support.google.com/googleplay/android-developer/answer/9859455)

- [ ] **개인정보 처리방침** — 공개 URL `https://dandani.yetimates.com/privacy`의 개정본 게시와 앱 안에서의 접근 경로를 확인한다. 현재 화면 코드에는 데이터 삭제 메뉴가 있다. [PrivacyMenu.js](../../frontend/src/components/PrivacyMenu.js) · [방침 소스](../../frontend/public/privacy/index.html)
- [ ] **데이터 보안 및 삭제** — 아래 표와 [선언 입력표](0020-store-declarations.md)를 현재 콘솔 응답 및 활성 배포 버전과 대조한다. 테스트 대상 환경에서 `설정 → 내 데이터 삭제`와 공개 삭제 안내를 확인한다. 현재 소스는 회원가입 없이 로컬 사용자 ID를 생성하고 `DELETE /api/me`로 해당 ID의 데이터 삭제를 요청한다. [사용자 ID](../../frontend/src/utils/userId.js) · [삭제 API 호출](../../frontend/src/api/me.js) · [Worker 삭제](../../workers/src/user-data-deletion.js)
- [ ] **앱 액세스** — 로그인 없이 진입하는 흐름을 확인하고, 심사자에게 문장 시작·되새기기·엽서·다른 사람들의 아침의 접근 방법을 적는다.
- [ ] **콘텐츠 등급 및 타겟층** — IARC 설문은 2026-12-10 서버 필터 배포 이후 기준으로 답한다: 다른 사람들의 아침에는 이용자가 직접 쓴 문장이 아니라 단단이가 준비한 문장 22개 중 이용자가 고른 문장만 자동 생성 가명과 함께 표시된다(사용자 생성 콘텐츠 없음, 이용자 간 자유 소통 없음). 작성 화면의 "가명으로 다른 사람에게 보일 수 있어요" 안내는 빌드 5까지 남아 있어 실제 동작보다 넓게 고지한다. 공개 방침의 만 14세 이상 기준과 콘솔 연령대 선택을 대조한다.
- [ ] **사용자 생성 콘텐츠(UGC)** — 작성 화면의 가명 공개 안내를 확인했다(실제로는 2026-12-10부터 서버가 준비된 문장만 내보내 직접 쓴 문장은 다른 이용자에게 표시되지 않으므로 UGC 전제가 약해졌다. 선언은 이 사실 기준). 현재 작성 화면과 다른 사람들의 아침 경로에서 약관 동의, 인앱 신고, 사용자 차단 기능은 확인되지 않았다. 콘솔 제출 전에 적용되는 조항과 운영상 조치가 충족되는지 확인한다. [작성 화면](../../frontend/src/components/phraseVariants/VariantA.js) · [다른 사람들의 아침](../../frontend/src/components/CommunityTicker.js) · [Google Play UGC 정책](https://support.google.com/googleplay/android-developer/answer/9876937)
- [ ] **광고·광고 ID·권한·기타 선언** — 현재 소스의 광고 및 광고 ID 미사용을 병합 매니페스트와 대조한다. 건강 앱, 금융 기능, 정부 앱 등 콘솔에 표시되는 선언은 실제 기능 기준으로 재응답한다. 건강 앱 선언은 마음 돌봄을 표방하는 스토어 문구까지 포함해 판단한다. [Android 매니페스트](../../frontend/android/app/src/main/AndroidManifest.xml) · [네이티브 플러그인](../../frontend/android/app/capacitor.build.gradle)

## 데이터 보안 코드 대조

| 항목 | 현재 코드의 수집·전송 | 콘솔 확인 |
| --- | --- | --- |
| 앱 활동 → 기타 사용자 생성 콘텐츠 | 작성한 문장과 선택한 문장 원문을 Worker → D1에 저장한다. 활성 문장 중 준비된 문장 22개와 일치하는 것만 가명·되새긴 일수와 함께 다른 이용자에게 표시한다(직접 쓴 문장은 비노출, 2026-12-10 서버 필터). [앱 요청](../../frontend/src/api/phrases.js) · [저장](../../workers/src/phrase-mutations.js) · [다른 사람들의 아침 API](../../workers/src/phrase-service.js) | 수집 예, 앱 기능, 지속 저장. 직접 작성은 선택이며 문장을 시작하면 선택한 문장도 전송된다. 필수/선택 답변에서 두 경로를 구분하고 가명 표시의 공유 예외 충족 여부를 확인한다. |
| 앱 활동 → 앱 내 상호작용 | 되새기기·누브·엽서 기록과 화면 방문·행동·유입 정보를 보낸다. 자체 분석은 이벤트·세션 ID·운영체제 계열을 D1에 저장한다. [엽서 요청](../../frontend/src/api/nuv.js) · [분석 초기화](../../frontend/src/index.js) · [이벤트 전송](../../frontend/src/analytics/analytics-transport.js) · [이벤트 저장](../../workers/src/core.js) | 수집 예, 앱 기능·분석, 지속 저장. 앱을 열면 이용 이벤트가 전송된다. |
| 기기 또는 기타 ID | 로컬에서 생성한 사용자 ID를 기능 및 자체 분석 요청의 `X-User-ID`에 사용한다. [ID 생성](../../frontend/src/utils/userId.js) · [API 요청](../../frontend/src/api/phrases.js) | 수집 예, 필수, 앱 기능·분석, 지속 저장. 세션 ID 처리도 함께 확인한다. |
| 위치·접속 정보 | 앱은 날짜 판정에 기기 시각과 시간대를 보낸다. 현재 Worker의 이벤트 저장은 IP를 기록하지 않고 User-Agent를 운영체제 계열로 축약한다. [시간 헤더](../../frontend/src/utils/clientTime.js) · [이벤트 저장](../../workers/src/core.js) | 소스 기준 위치 수집 근거가 없다. 실제 운영 Worker와 Cloudflare 처리, 과거 이벤트 데이터 정리 여부를 확인한 뒤 선언과 방침에 반영한다. |
| 제3자 요청과 공유 | 앱 진입에 GA4·PostHog 초기화는 없다. HTML은 unpkg에서 Ionic 스크립트를 로드한다. 카카오 키가 설정된 빌드는 공유 시트에서 카카오 SDK를 미리 불러오고, 공유를 선택하면 문장·링크를 전송한다. OS 공유는 이용자가 엽서 이미지를 전달한다. [웹 진입 HTML](../../frontend/public/index.html) · [분석 진입](../../frontend/src/index.js) · [공유 시트](../../frontend/src/components/ShareSheet.js) · [카카오 SDK](../../frontend/src/share/kakaoShare.js) | CDN·SDK의 접속 데이터 처리와 Cloudflare 수탁 범위를 확인한다. 이용자가 시작한 공유 예외는 공유 동작별로 판단한다. |
| 암호화·삭제 | 기본 운영 API는 HTTPS다. 앱은 Worker 삭제 성공 후 이 기기의 로컬·세션 저장소를 초기화한다. [API 주소](../../frontend/src/api/config.js) · [삭제 API 호출](../../frontend/src/api/me.js) | 출시 빌드의 API 주소와 외부 전송의 HTTPS, 운영 환경의 삭제 성공 및 공개 문의 경로를 확인한다. |

데이터 보안 답변은 현재 Google Play에서 배포 중인 다른 버전·트랙과 SDK의 동작도 포함해 확정한다. 콘솔 답변과 운영 환경을 대조하는 단계는 남아 있다. [Google Play 데이터 보안 도움말](https://support.google.com/googleplay/android-developer/answer/10787469)

## 타겟 API와 비공개 테스트

- [x] **소스** — `versionCode 23`, `versionName "1.1.0"`, `compileSdkVersion 36`, `targetSdkVersion 36`을 확인했다. [앱 Gradle](../../frontend/android/app/build.gradle) · [SDK 설정](../../frontend/android/variables.gradle)
- [ ] **콘솔** — 일반 Android 신규 앱·업데이트의 API 36 이상 요구는 2026-08-31부터 적용된다. 2026-12-04 출시 계획에 기록된 API 36 정책 문제는 승인 후 새 AAB의 매니페스트와 Play 앱 번들 탐색기에서 확인하고, 정책 문제의 해소 여부를 확인한다. [Google Play 타겟 API 요건](https://support.google.com/googleplay/android-developer/answer/11926878)
- [ ] **대표 승인 후** — 기존 최고 versionCode 22와 대상 비공개 트랙을 콘솔에서 다시 확인한다. 23의 서명 및 SHA-256이 확인된 AAB를 해당 비공개 트랙에 올리고, 유효 시각과 콘솔 처리 결과를 기록한다.
- [ ] **테스터** — 출시 계획에 기록된 옵트인 2명부터 업데이트하고, 대상 계정의 프로덕션 신청 요건인 12명 이상 연속 14일 옵트인을 확인한다. 신규 설치와 이전 버전 업데이트에서 문장·되새기기·엽서·내 데이터 삭제를 확인한다. [Google Play 비공개 테스트 요건](https://support.google.com/googleplay/android-developer/answer/14151465)
