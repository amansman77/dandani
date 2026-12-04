# 2026-12 스토어 출시 준비 (iOS 1.1.0, Android 첫 프로덕션)

## Problem 1-Pager

- **Context:** 대표 결정(2026-12-04)으로 단단이를 App Store 최신본으로 업데이트하고 Android를 정식 출시한다. 동결 해제는 출시 작업에 한하며 새 기능 개발은 하지 않는다.
- **Problem:** App Store 1.0.2(4)(2026-08-09) 이후 190커밋으로 핵심 흐름이 바뀌었다. 앱은 Google Analytics 4, PostHog, 자체 이용 분석을 보내고 직접 쓴 문장을 다른 사용자에게 공개하는데, 개인정보처리방침과 스토어 선언이 이를 다 설명하지 않는다. Play는 API 36 타겟을 요구하며, Android 릴리스 서명 키가 이 Mac에 없다.
- **Goal:** 실제 수집과 고지·스토어 선언을 일치시킨 뒤 iOS 1.1.0(5)과 Android versionCode 23을 제출한다.
- **Non-Goals:** 새 기능, 운영 데이터 정리, 웹·API 재배포(배포 이후 문서 커밋뿐이라 불필요).
- **Constraints:** 제출·콘솔 변경·배포는 대표 승인 후. 키·토큰 값은 저장소와 로그에 남기지 않는다.

## 현황 (2026-12-04 확인)

| 항목 | 상태 |
|---|---|
| 웹·API | main HEAD는 Pages 배포(`4916bbd`) 이후 문서 2커밋뿐. Worker도 2026-10-31 이후 코드 변경 없음 |
| iOS | 1.0.2(4) 출시 중. 팀 `96255LJ7ZB` 자동 서명. 로컬 `ios/App/App/public`은 8월 번들이라 새 빌드·동기화 필요 |
| Android (Play) | 프로덕션 비활성. 비공개 테스트 12명·14일 요건 적용, 현재 옵트인 2명. 최고 versionCode 22(1.0.2). 정책 문제 "API 36 이상 타겟 필요"로 업데이트 거부 상태. 앱 콘텐츠 선언 11개는 2025-12-13~15 이후 미갱신 |
| Android 서명 | `keystore.properties`와 릴리스 keystore가 이 Mac 어디에도 없음. Play 앱 서명 사용 여부는 콘솔에서 대표 확인 필요 |
| 위생 작업 | 브랜치 `ai/release-hygiene`(7929f43): 키 스크립트 비밀번호 제거, 릴리스 WebView 디버깅 끔, compile/target SDK 36·minSdk 24, Capacitor CLI 8.0.0, 버전 iOS 1.1.0(5)·Android 1.1.0(23). 프런트엔드 테스트 33개·lint·빌드 통과. JDK·SDK 36이 없어 Gradle 빌드는 미검증 |

### Android 빌드 도구 (2026-12-04 설치, 기존 설정은 바꾸지 않음)

| 도구 | 위치 | 설치 방법 |
|---|---|---|
| JDK 21 (openjdk 21.0.13) | `/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home` | `brew install openjdk@21` (keg-only, 시스템 `java`와 셸 설정은 건드리지 않음) |
| Android command-line tools (`sdkmanager`) | `/opt/homebrew/bin/sdkmanager` | `brew install --cask android-commandlinetools` |
| Android SDK: platform-tools, platforms;android-36, build-tools;36.0.0·35.0.0 | `~/Library/Android/sdk` | `sdkmanager --sdk_root=~/Library/Android/sdk ...`, 라이선스 동의. 35.0.0은 Gradle이 자동 설치 |

빌드 확인(브랜치 `ai/release-hygiene`): 아래로 서명 없는 `app-release.aab`(약 9.7 MB)가 만들어진다. 서명은 업로드 키를 확보한 뒤 `keystore.properties`로 한다.

```sh
export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home ANDROID_HOME=~/Library/Android/sdk
cd frontend && npm run build && npx cap sync android && (cd android && ./gradlew bundleRelease)
```

### 업로드 키 (2026-12-04 교체 요청)

새 업로드 키를 만들고 Play Console › 앱 서명에서 "업로드 키 재설정 요청"(사유: 업로드 키를 분실함)을 제출했다. Play 표시: **2026-12-06 22:44 KST부터 유효**. 그 전에 올리는 AAB는 거부된다.

| 항목 | 위치 |
|---|---|
| 키 저장소 (PKCS12, alias `upload`) | `~/Library/Application Support/yetimates/keys/dandani-upload.jks` |
| Play에 올린 인증서 | 같은 폴더 `dandani-upload-certificate.pem` (SHA-256 `BF:BC:A6:5B:…:5D:87`) |
| 키 비밀번호 | macOS 키체인 `dandani-upload-key` (저장소·로그에 두지 않음) |
| 백업 | iCloud Drive `yetimates-key-backups/dandani-upload-key-2026-12-04.tar.gz.enc` (AES-256, 복호 암호는 키체인 `dandani-upload-key-backup`) |

1.1.0(23) 서명 빌드와 Play 확인은 [Android 비공개 테스트 업로드 점검표](0020-android-closed-track.md)를 따른다. 암호화 백업 복구:
`security find-generic-password -a dandani -s dandani-upload-key-backup -w | openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass stdin -in <백업 파일> | tar -xzf -`

과거 `create-keystore.sh`에 들어 있던 비밀번호는 Git 이력에 남아 있다. 그 비밀번호로 만든 키를 쓰고 있었다면 새 업로드 키로 바꾼다.

## 앱이 실제로 보내는 데이터

| 경로 | 앱(iOS·Android)에서 | 보내는 것 |
|---|---|---|
| 자체 기능 API (`dandani-api` Worker → D1) | 항상 | 무작위 사용자 ID, 기기 시각·시간대, 직접 쓴 문장 원문, 되새기기·엽서 기록. **활성 문장은 가명·되새긴 일수와 함께 다른 사용자에게 표시됨** |
| 자체 이용 분석 (`/api/analytics/event` → D1 `user_events`) | 항상 | 사용자·세션 ID, 화면·행동 이벤트, 유입 정보, User-Agent, 접속 IP(IPv4는 뒤 두 자리 가림, **IPv6는 원문 저장 가능**) |
| PostHog (`us.i.posthog.com`) | 키가 들어간 빌드에서 | 같은 사용자 ID로 identify, 페이지뷰·클릭 자동 수집, 기기·WebView 정보 |
| Google Analytics 4 | 항상 (공용 `index.html`) | 페이지뷰, URL·리퍼러, 브라우저·기기 정보 |
| 카카오·X·OS 공유 | 사용자가 공유할 때 | 문장·링크·엽서 이미지 |
| Sentry·Firebase·광고 ID·ATT | 없음 | — |

## 개인정보 선택지 (대표 결정)

| | A. 앱에서 외부 분석 제거, 자체 분석은 익명화 | B. 현행 유지, 전부 고지 | C. 앱에서는 분석 전부 끔 |
|---|---|---|---|
| 앱 변경 | 네이티브 빌드에서 GA4·PostHog 미탑재, 자체 이벤트는 IP 미저장·IPv6 포함 마스킹·User-Agent 축약 | 없음(IPv6 마스킹만 권장) | 네이티브 빌드에서 GA4·PostHog·자체 이벤트 전송 끔. 기능 API만 남음 |
| 문장 공개 | 작성 화면에 "가명으로 다른 사람에게 보일 수 있음" 안내(또는 공개 선택) — 세 안 공통 | 공통 | 공통 |
| App Store 라벨(요지) | 사용자 콘텐츠(기능), 식별자 – 사용자 ID(기능·분석), 사용 데이터 – 제품 상호작용(분석). 추적 아님 | A + 기기 ID·진단·위치(대략, IP 기반) 가능성, 분석 SDK 2종 명시. GA4 광고 연동이 있으면 추적 검토 | 사용자 콘텐츠(기능), 식별자 – 사용자 ID(기능) |
| Play 데이터 보안(요지) | 수집: 개인 메시지성 콘텐츠(사용자 작성 문장), 앱 활동, 앱 내 식별자. 공유 없음 | A + 기기 또는 기타 ID, 대략 위치 가능성, 제3자(Google·PostHog) 처리 명시 | 수집: 사용자 작성 문장, 앱 내 식별자. 분석 없음 |
| 방침 개정 | 중간 | 큼(제3자 2곳, IP·UA 보관 기간, 국외 이전) | 작음 |
| 구현 공수 | 1~1.5일 | 0.5일(코드) + 고지 1일 | 0.5~1일 |
| 잃는 것 | 앱 사용자 GA4·PostHog 지표 (웹은 유지) | 없음, 대신 고지·심사 부담 큼 | 앱 사용자 행동 지표 전부 (웹은 유지) |

CTO 권장: **A**. 앱 지표는 자체 이벤트로 남기면서 선언을 최소화하고, 심사에서 제3자 SDK 설명 부담을 없앤다.

## 출시 순서

1. 대표: 개인정보 선택지와 문장 공개 방식 결정, Play 앱 서명 확인(필요하면 업로드 키 재설정 요청), 데이터 보안 응답 CSV 내보내기.
2. CTO: 결정안 구현 → `ai/release-hygiene`과 함께 main 반영 → 개인정보처리방침 개정안(대표 승인 후 게시).
3. CTO: iOS 번들 재생성·`npx cap sync ios`·Archive(1.1.0(5)), 이전 버전 위 업데이트 실기기 확인.
4. CTO: JDK 21·SDK 36 준비 후 서명된 AAB(23) 생성 → 내부 테스트.
5. 대표: App Store 개인정보 라벨·Play 데이터 보안 갱신, 판매자 신고(Apple·Google) 완료, 제출. Android는 비공개 테스터 12명·14일 충족 후 프로덕션 신청.

## App Store 업데이트 소식 초안

- 매일 아침 나에게 필요한 문장 하나를 골라 되새겨 보세요. 추천 문장을 고르거나 직접 쓸 수 있어요.
- 되새긴 하루마다 누브가 하나씩 쌓여요. 지난 문장과 되새긴 날은 문장 기록과 누브 장부에서 볼 수 있어요.
- 같은 문장을 3일 연속 되새기면 작심삼일 엽서와 특별한 배경을 받을 수 있어요.
- 마음에 드는 문장은 엽서로 만들어 간직하거나 이미지로 공유할 수 있어요. 다른 사람들이 되새기는 문장도 둘러보세요.

## 대표 승인 후 과거 자체 이용 기록 정리

[일회성 SQL](../../workers/schemas/schema_v261204_anonymize_user_events.sql)은 D1 `user_events`의
접속 IP를 NULL로 바꾸고 User-Agent를 현재 Worker의 운영체제 계열로 축약한다. 사용자 ID·세션 ID와
이벤트 자체는 유지된다. 최신 Worker가 신규 행에 IP를 저장하지 않는 상태인지 확인한 뒤 진행한다.

1. 저장소 루트에서 SQL 파일 상단 주석의 `SELECT COUNT(*) AS affected_rows …`만 복사해 실행한다.
   `cd workers` 후 `npx wrangler d1 execute dandani-db --remote --command "<주석의 SELECT>"`로
   대상 행 수만 기록한다. 원본 IP나 User-Agent는 조회하거나 출력하지 않는다.
2. 대표 승인 및 대상 DB 확인 후 `workers/`에서 딱 한 번 실행한다.

   ```sh
   npx wrangler d1 execute dandani-db --remote --file=schemas/schema_v261204_anonymize_user_events.sql
   ```

3. 같은 읽기 전용 쿼리를 다시 실행해 `affected_rows = 0`인지 확인한다. 정리가 확인되면 두 공개
   방침과 초안의 한국어·영어 `TODO-after-cleanup` 주석 안 문장을 본문에 반영한다.

## 자체 이용 기록 자동 삭제

기존 Worker cron의 매일 09:30 UTC(한국 시간 18:30) 실행에서 예약 시각 기준 365일이 지난
`page_visit`이 아닌 `user_events` 행을 삭제하고, `page_visit` 행은 되새긴 일수 계산(`phrase-dates.js`)에 쓰이므로
지우지 않고 `event_data`·`session_id`·`user_agent`만 비운다(사용자 ID와 날짜만 남음). 각각 오래된 순서로
500행씩 최대 10회 처리한다.
배치가 중간에 실패하면 완료된 배치는 유지되고 다음 실행이 남은 행을 처리한다.

[날짜 인덱스 마이그레이션](../../workers/schemas/schema_v261204_user_events_retention_index.sql)은
배치가 매번 전체 테이블을 읽는 비용을 피하기 위해 Worker 출시 전에 적용한다.
그래서 1년이 지나도 활성 문장의 방문 일수는 줄지 않는다.

수동 실행의 배치 1회에 해당하는 SQL은 아래와 같다. 예약 실행과 같은 기준으로 재현하려면
`'now'`를 해당 예약 시각의 UTC ISO 문자열로 바꾼다. 한 실행과 동일한 상한을 적용하려면
삭제된 행이 500개 미만일 때 또는 10회에 도달했을 때 중단한다.

```sql
DELETE FROM user_events
WHERE id IN (
  SELECT id FROM user_events
  WHERE event_type != 'page_visit' AND created_at < datetime('now', '-365 days')
  ORDER BY created_at, id
  LIMIT 500
);
UPDATE user_events SET event_data = '{}', session_id = NULL, user_agent = NULL
WHERE id IN (
  SELECT id FROM user_events
  WHERE event_type = 'page_visit' AND created_at < datetime('now', '-365 days')
    AND (event_data != '{}' OR session_id IS NOT NULL OR user_agent IS NOT NULL)
  ORDER BY created_at, id
  LIMIT 500
);
```

## 개인정보 개정 후속 출시에 필요한 결정

- 삭제 기능은 대표 승인 후 앱·웹과 Worker, 방침의 출시 시점을 맞춘다. 기존 `X-User-ID`는 앱·브라우저가
  제시하는 식별값이다. 구버전의 ID 형식과 웹 분석 서비스에 전송된 ID를 고려해 출시 전 삭제 권한을
  확인한다. 여러 탭이나 구버전에서 동일한 ID로 후속 쓰기가 발생하면 그 쓰기는 별개 요청으로 처리된다.
- D1 삭제 시 날짜별 봉인 루트는 보존된다. 삭제된 원장으로 과거 봉인에 대한 새 증명을 만들 수 없으며,
  외부로 공유한 사본, 웹 분석의 기존 데이터, D1 복구 보존기간은 각 처리 경로에서 검토한다.
- 콘솔 응답은 [스토어 개인정보 선언 입력표](0020-store-declarations.md)를 따른다.
