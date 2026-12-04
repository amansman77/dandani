# 개인정보처리방침 개정안

## Problem 1-Pager

- **Context** — 2026-12-04 출시 준비에서 대표가 개인정보 선택지 A와 문장 입력 안내를 선택했다.
- **Problem** — 앱이 GA4와 PostHog를 사용한다. 자체 이용 이벤트에 원본 User-Agent와 IPv6가 남을 수 있고, 문장을 저장하기 전에 다른 사람에게 표시될 수 있다는 안내가 없다.
- **Goal** — 앱의 외부 이용 분석을 끄고, 자체 이벤트의 기기 정보는 대략적인 분류로 제한한다. 문장 작성 화면과 방침에 실제 데이터 흐름을 안내한다.
- **Non-Goals** — 웹 분석 설정 변경, 과거 이벤트 소급 정리, 스토어 제출, 배포.
- **Constraints** — 기존 D1 스키마와 API 계약을 유지한다. 키를 기록하지 않는다. 두 공개 경로에 같은 방침을 둔다.

## 구현 선택

1. 공용 번들이 실행될 때 Capacitor로 한 번 분기한다. 빌드 과정은 단순하지만 네이티브와 웹 양쪽을 검증해야 한다. D1의 기존 열은 두고 신규 행의 IP는 NULL로 저장한다.
2. 앱과 웹 번들을 따로 만들고 D1 열을 정리한다. 산출물을 물리적으로 분리할 수 있지만 빌드 설정과 데이터 마이그레이션이 추가되어 출시 중 오류 범위가 넓어진다.

1안을 선택한다. User-Agent는 기기 모델이나 버전을 남기지 않고 운영체제 계열만 고정된 값으로 저장한다.

## 영향 범위

- 프런트엔드 진입점과 PostHog 전송 경로에서 외부 분석을 제어한다. 자체 방문·행동 이벤트는 기존 API로 전송한다.
- Worker의 공통 이벤트 저장 경로를 바꾸므로 문장 시작·은퇴에서 기록하는 이벤트에도 같은 제한이 적용된다. 기존 이벤트와 집계는 같은 스키마를 사용한다.
- 같은 문장 입력 화면을 쓰는 새 문장 작성, 추천 문장 편집, 문장 바꾸기에 모두 안내를 표시한다.

## 법무 검토용 변경 요약

- 시행일을 2026-12-04로 변경한다. iOS·Android 앱의 외부 이용 분석을 끄고, 웹사이트에서만 GA4와 PostHog를 사용한다고 명시한다.
- 앱과 웹이 보내는 무작위 사용자 ID, 문장 원문, 되새기기 날짜와 관련 서비스 기록을 설명한다. Cloudflare D1 저장과 활성 문장의 가명·되새긴 일수 표시를 명시한다.
- 자체 이벤트에는 사용자·세션 ID, 이용 행동과 유입 정보 등을 기록한다. 새 이벤트에는 IP 주소를 저장하지 않고 User-Agent에서 얻은 운영체제 계열만 저장한다. 개정 전 기록에는 종전 값이 남아 있을 수 있다.
- 기존 방침의 섹션 순서와 영어 본문을 유지했다. 법무 검토본의 전체 문안은 두 공개 경로와 같다.

## 개인정보처리방침 전문

# Privacy Policy

Effective date: December 4, 2026

Dandani ("we", "us", "our") helps you choose a sentence you need and reflect on it each morning.

We care deeply about your privacy. This document explains what data we collect, how we use it, and what rights you have.

## 1. Information We Collect

The iOS and Android apps and the website send the information below to Dandani's service.

**You can use Dandani without creating an account.**

We use a randomly generated user ID to associate your records and usage events with your app or browser. We do not ask for your name, email address, or phone number to use these features.

### 1.1. Usage Data

Our own analytics records include:

- A randomly generated user ID and a session ID.
- Screen visits and actions, such as starting a sentence or recording a reflection, and related details such as a sentence ID, reflection count, or referral campaign when available.
- A broad device class based on the operating system family, such as iOS or Android. We derive it from the request's User-Agent and store only the class in new usage records. We do not store your IP address in those records.

### 1.2. Sentences and Reflection Records

We receive the sentences you save, the dates you record a reflection, and the information needed to keep your Nuv ledger and postcards. Requests also include the device time and time zone for date-based features.

Your active sentence can appear to other users under a generated pseudonym, together with the number of days you have reflected on it.

## 2. How We Use Your Data

We use the information to:

- Show your active sentence, reflection history, Nuv ledger, and postcards.
- Show active sentences under pseudonyms so other users can discover them.
- Understand visits, feature use, and return visits so we can improve Dandani.

## 3. Data Storage and Retention

- We store sentences, reflection records, Nuv and postcard records, and our own usage events in Cloudflare D1. Your app or browser stores the user ID locally.
- Usage records created before this change may still contain IP address information and full User-Agent strings.
- You can ask us to delete your data using the contact details below.

## 4. Third-Party Services

The updated iOS and Android apps do not use third-party analytics. Google Analytics 4 (GA4) and PostHog are used only on the website.

- GA4 receives page visits, page URLs, referrers, and browser and device information.
- When enabled on the website, PostHog receives the same randomly generated user ID, page visits, clicks and other page interactions, and browser, device, and referral information.

We use Cloudflare to process requests and store service data. We use aggregate usage statistics in internal reports and service analysis.

If you choose to share a sentence or postcard, the sharing service you select can receive the content you share, such as sentence text, a link, or a postcard image.

## 5. Children's Privacy

Dandani is intended for adults.

If you are under 16, please use the app only with the consent and supervision of a parent or legal guardian.

We do not knowingly collect personal information from children.

## 6. Your Rights

Depending on your location, you may have the right to:

- Access the data we hold about you
- Request deletion of your data
- Object to certain types of processing

To exercise these rights, please contact us using the information below.

## 7. Security

We take reasonable technical and organizational measures to protect your data against unauthorized access, alteration, disclosure, or destruction.

However, no method of transmission or storage is 100% secure. We cannot guarantee absolute security.

## 8. Changes to This Policy

We may update this Privacy Policy from time to time.

When we do, we will update the effective date at the top of this page.

## 9. Contact Us

If you have any questions about this Privacy Policy, please contact:

**Email:** [support@yetimates.com](mailto:support@yetimates.com)

**Operator:** Yetimates

[← Back to Dandani](/)
