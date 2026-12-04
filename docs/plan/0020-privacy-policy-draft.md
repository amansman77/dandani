# 개인정보 처리방침 개정안

## 게시 전 확인

- 이 문안은 외부 이용 분석이 꺼진 앱 업데이트와 ‘내 데이터 삭제’ 기능 및 API를 함께 게시하는 경우를 기준으로 한다. 앱 배포 및 방침 게시 전 대표 승인이 필요하다.
- 운영자·보호책임자 정보, 항목별 보유기간 및 집행 방법, D1 복구 보존기간, 수탁사별 처리국가·국외 이전 근거를 확정해 중괄호 값을 치환한다. GA4 및 PostHog 보유기간과 설정은 운영 콘솔에서 확인한다.
- 법무 검토 M-7의 유예 문구를 반영했다. 게시 전 정리가 완료되면 양쪽 언어에서 과거 IP·브라우저 정보 문장을 제거한다. 유예 문구로 게시한다면 대표가 2027년 3월 31일 정리 기한을 확정한다.
- 이메일 요청은 지원팀의 사용자 ID 확인 방법과 본인 확인 절차를 마련한 뒤 처리한다. 아래 10일 처리 기한과 변경 공지 일정은 운영 절차에 반영한다.
- 웹 분석 제거를 결정하면 [웹 분석 제거 시 문안](0020-web-no-third-party-analytics.md)을 반영한다.

## 개인정보 처리방침 전문

# 단단이 개인정보 처리방침

시행일 2026-12-04

Yetimates가 운영하는 단단이는 필요한 문장을 골라 매일 아침 되새길 수 있는 서비스입니다. 회원가입 없이 이용할 수 있으며, 앱이나 브라우저에 저장된 무작위 사용자 ID로 기록을 연결합니다. 서비스 이용을 위해 이름, 이메일 주소, 전화번호를 입력받지 않습니다.

## 1. 처리 목적, 항목, 보유기간

| 처리 목적 | 처리 항목 | 보유기간 |
| --- | --- | --- |
| 이용자 및 기록 식별 | 무작위 사용자 ID | {{보유기간_사용자ID}} |
| 문장 저장과 기록 제공, 다른 사람들의 아침 표시 | 작성하거나 고른 문장, 활성·은퇴 상태와 날짜 | {{보유기간_문장}} |
| 되새기기와 누브 장부 제공 | 되새긴 날짜, 누브 내역과 누브 수, 누브 날짜 기준 시간대와 봉인용 식별값. 날짜 계산에 기기 시각과 시간대를 사용합니다. | {{보유기간_되새기기_누브}} |
| 엽서 발행과 엽서함 제공 | 엽서에 담긴 문장, 날짜, 발행번호, 되새긴 일수, 배경과 저장 상태. 이전 버전에서 작성한 실천 기록과 그 내용도 포함됩니다. | {{보유기간_엽서_이전기록}} |
| 서비스 이용 분석 및 개선 | 사용자·세션 ID, 화면 방문과 행동, 문장 ID·되새긴 일수 등 관련 값, 유입 캠페인 정보, 운영체제 계열 | {{보유기간_자체이용기록}} |
| 웹 이용 분석(GA4) | 페이지 방문, URL, 리퍼러, 브라우저·기기 정보, 쿠키 식별자 | {{보유기간_GA4}} |
| 웹 이용 분석(PostHog 사용 시) | 같은 무작위 사용자 ID, 페이지 방문·이탈, 클릭 등 페이지 상호작용, 브라우저·기기·유입 정보, 쿠키 또는 브라우저 저장소 식별자 | {{보유기간_PostHog}} |
| 문의 및 권리 행사 처리 | 이용자가 이메일로 제공한 연락처, 요청 내용 및 확인에 필요한 정보 | {{보유기간_문의_권리요청}} |

새 자체 이용 기록에는 접속 IP 주소를 저장하지 않으며, User-Agent에서 운영체제 계열만 추출해 저장합니다. 2026년 12월 4일 이전에 수집된 이용 기록에는 접속 IP 주소(IPv4는 일부 가림)와 브라우저 정보가 남아 있을 수 있으며, 2027년 3월 31일까지 삭제 또는 익명 처리합니다.

## 2. 다른 사람들의 아침에 표시되는 정보

직접 쓰거나 고른 문장 중 현재 되새기고 있는 문장은, 다른 이용자가 둘러볼 수 있도록 단단이가 만든 가명, 그 문장을 되새긴 일수와 함께 표시됩니다. **이름·연락처 등 개인을 알아볼 수 있는 내용을 문장에 쓰지 마세요.** 문장을 바꾸거나 해당 문장이 은퇴하면 이전 문장은 새 조회 결과에 표시되지 않습니다. 삭제가 완료되면 저장된 문장이 삭제되어 새 조회 결과에서 즉시 내려갑니다. 이미 다른 이용자가 캡처·공유한 내용은 저희가 삭제할 수 없습니다.

## 3. 처리위탁 및 국외 이전

서비스 운영을 위해 아래와 같이 개인정보 처리를 위탁하며, 이 과정에서 개인정보가 국외로 이전될 수 있습니다. 이전받는 업체에 대한 문의는 [단단이 지원팀](mailto:support@yetimates.com)으로 보내 주세요.

| 수탁자 | 이전 국가 | 이전 항목 | 시기·방법 | 목적 | 보유기간 |
| --- | --- | --- | --- | --- | --- |
| [Cloudflare, Inc.](https://www.cloudflare.com/privacypolicy/) | 미국 등 Cloudflare 데이터센터 소재국 ({{Cloudflare_실제_처리국가}}) | 무작위 사용자 ID, 작성·선택한 문장, 되새기기·누브·엽서 기록, 자체 이용 기록 | 앱·웹 이용 시 HTTPS로 수시 전송 | 서비스 요청 처리 및 Cloudflare D1 저장 | 제1절의 항목별 보유기간 |
| [Google LLC (GA4)](https://policies.google.com/privacy) | 미국 ({{GA4_추가_처리국가}}) | 제1절의 GA4 웹 이용 분석 항목 | 웹 이용 시 HTTPS로 수시 전송 | 웹 이용 분석 및 개선 | {{보유기간_GA4}} |
| [PostHog, Inc.](https://posthog.com/privacy) | 미국 ({{PostHog_실제_처리국가}}) | 제1절의 PostHog 웹 이용 분석 항목 | PostHog가 활성화된 웹 이용 시 HTTPS로 수시 전송 | 웹 이용 분석 및 개선 | {{보유기간_PostHog}} |

국외 이전의 근거는 {{국외이전_근거}}입니다. Cloudflare로의 이전을 거부하려면 앱과 웹사이트 이용을 중단하거나 제4절에 따라 삭제를 요청하실 수 있습니다. Cloudflare로의 이전 없이 서비스를 이용할 수 없습니다.

iOS·Android 앱에서는 외부 이용 분석을 사용하지 않습니다. 웹의 GA4와 PostHog는 쿠키나 브라우저 저장소로 방문과 이용을 연결할 수 있습니다. 웹 분석을 제한하려면 브라우저에서 쿠키나 사이트 데이터를 차단·삭제하고, GA4에는 [Google Analytics 차단 부가 기능](https://tools.google.com/dlpage/gaoptout)을 사용할 수 있습니다. 쿠키 설정과 별도로 브라우저에서 분석 서비스 연결을 차단할 수 있습니다.

이용자가 직접 공유를 선택할 때만 문장·링크·엽서 이미지가 선택한 서비스로 전달됩니다. 저희가 먼저 제3자에게 제공하지 않습니다.

## 4. 정보주체 권리와 행사 방법

열람·정정·삭제·처리정지·동의 철회를 [support@yetimates.com](mailto:support@yetimates.com)으로 요청할 수 있습니다. 삭제는 앱 또는 웹의 **설정 → 내 데이터 삭제**에서 요청할 수도 있습니다.

이메일로 삭제를 원하시면 제목에 **삭제 요청**을 적고 지원팀에서 안내받은 방법으로 사용자 ID를 알려 주세요. 지원팀은 본인 확인 후 10일 이내에 요청을 처리하고 결과를 알려 드립니다. 삭제 범위는 사용자 ID로 연결되는 문장, 되새기기·누브·엽서, 이전 버전 기록 및 자체 이용 기록입니다. 앱에서 삭제하면 이 기기의 단단이 저장 데이터도 지워집니다. 삭제한 기록은 복구할 수 없습니다. 웹 분석 업체에 이미 전송된 정보에 대해 권리를 행사하려면 같은 이메일로 요청해 주세요.

## 5. 파기 절차와 방법

보유기간이 지나거나 삭제 요청이 확인되면 해당 항목을 확인한 뒤 서비스 데이터베이스에서 지체 없이 삭제합니다. 법령에 따라 보존해야 하는 항목은 해당 기간 동안 별도로 보관한 뒤 파기합니다. 복구용 백업에 남아 있는 기록은 {{보유기간_백업}}이 만료되면 제거됩니다. 전자 기록은 보존기간이 끝나면 복구할 수 없도록 파기합니다.

## 6. 안전성 확보조치

앱과 웹사이트에서 운영 API로 전송하는 개인정보는 HTTPS로 암호화합니다. D1은 Worker의 데이터베이스 바인딩을 통해 접근하고, 운영용 API는 권한 확인을 거칩니다.

## 7. 만 14세 미만 아동

단단이는 만 14세 이상 이용자를 대상으로 합니다. 만 14세 미만 아동의 개인정보를 알고 수집하지 않으며, 만 14세 미만으로 확인되는 경우 해당 정보를 삭제합니다. 보호자께서 아동이 이용한 사실을 알게 되면 [support@yetimates.com](mailto:support@yetimates.com)으로 연락해 주세요.

## 8. 처리방침 변경 고지

내용이 바뀌면 시행 7일 전(중요한 변경은 30일 전)까지 앱 안 또는 이 페이지에 공지합니다.

## 9. 개인정보 보호책임자

운영자 {{운영자_성명}}(Yetimates). 개인정보 보호책임자는 {{보호책임자_성명}}({{보호책임자_직책}})이며 연락처는 {{연락처}}입니다. 개인정보 관련 문의·불만·열람·삭제 요청은 [support@yetimates.com](mailto:support@yetimates.com)으로 보내 주세요.

# Privacy Policy

Effective date December 4, 2026

Dandani, operated by Yetimates, helps you choose a sentence and reflect on it each morning. You can use it without creating an account. A randomly generated user ID stored by your app or browser links your records. We do not ask you to enter a name, email address, or phone number to use the service.

## 1. Purposes, data, and retention

| Purpose | Data processed | Retention |
| --- | --- | --- |
| Identify users and link records | Randomly generated user ID | {{보유기간_사용자ID}} |
| Manage sentences and histories, and show community phrases | Sentences you write or choose, active or retired status, and dates | {{보유기간_문장}} |
| Provide reflections and the Nuv ledger | Reflection dates, Nuv transactions and totals, Nuv time zone, and a value used to seal the ledger. We use device time and time zone to calculate dates. | {{보유기간_되새기기_누브}} |
| Issue postcards and provide saved postcards | Sentence, date, issue number, reflection days, background and saved status. This includes practice records and their content from earlier versions. | {{보유기간_엽서_이전기록}} |
| Analyze and improve the service | User and session IDs, screen visits and actions, details such as sentence ID and reflection days, referral campaign, and operating system family | {{보유기간_자체이용기록}} |
| Website analytics (GA4) | Page visits, URLs, referrers, browser and device information, and cookie identifiers | {{보유기간_GA4}} |
| Website analytics (when PostHog is enabled) | The same randomly generated user ID, page visits and exits, clicks and other page interactions, browser, device and referral information, and identifiers in cookies or browser storage | {{보유기간_PostHog}} |
| Respond to inquiries and rights requests | Contact details, request details and verification information you provide by email | {{보유기간_문의_권리요청}} |

New first-party usage records store the operating system family derived from the User-Agent. They do not store the connection IP address. Usage records collected before December 4, 2026 may contain connection IP addresses (partially masked for IPv4) and browser information. We will delete or anonymize those values by March 31, 2027.

## 2. Community phrases

To help other users discover sentences, we may show the sentence you are currently reflecting on, whether you chose it or wrote it. It appears with a generated pseudonym and the number of days you have reflected on it. **Do not include identifying information such as names or contact details in a sentence.** Once you change or retire a sentence, it stops appearing in new community results. Once deletion is complete, the stored sentence is removed from new results immediately. We cannot remove copies other users have already captured or shared.

## 3. Service providers and international transfers

We entrust the processing below to service providers to operate Dandani. This may involve international transfers. For questions about recipients, email [Dandani support](mailto:support@yetimates.com).

| Processor | Destination | Data | Timing and method | Purpose | Retention |
| --- | --- | --- | --- | --- | --- |
| [Cloudflare, Inc.](https://www.cloudflare.com/privacypolicy/) | United States and other countries where Cloudflare operates data centers ({{Cloudflare_실제_처리국가}}) | Randomly generated user ID, sentences you write or choose, reflection, Nuv and postcard records, and first-party usage records | Sent over HTTPS during app and website use | Process service requests and store data in Cloudflare D1 | Periods listed in section 1 |
| [Google LLC (GA4)](https://policies.google.com/privacy) | United States ({{GA4_추가_처리국가}}) | GA4 website analytics data listed in section 1 | Sent over HTTPS during website use | Website analytics and improvement | {{보유기간_GA4}} |
| [PostHog, Inc.](https://posthog.com/privacy) | United States ({{PostHog_실제_처리국가}}) | PostHog website analytics data listed in section 1 | Sent over HTTPS during website use when PostHog is enabled | Website analytics and improvement | {{보유기간_PostHog}} |

The basis for international transfers is {{국외이전_근거}}. You can decline transfers to Cloudflare by stopping use of the app and website or by requesting deletion as described in section 4. Those transfers are required to provide the service.

The iOS and Android apps do not use third-party usage analytics. On the website, GA4 and PostHog can use cookies or browser storage to link visits and interactions. To limit website analytics, block or clear cookies and site data in your browser, and use the [Google Analytics opt-out add-on](https://tools.google.com/dlpage/gaoptout) for GA4. You can also block connections to analytics services in your browser.

When you choose to share, the sentence, link, or postcard image is sent to the service you select. We do not initiate those transfers.

## 4. Your rights and how to exercise them

Email [support@yetimates.com](mailto:support@yetimates.com) to request access, correction, deletion, suspension of processing, or withdrawal of consent. You can also request deletion in the app or website through **Settings → Delete my data** (설정 → 내 데이터 삭제).

For deletion by email, use **Deletion request** as the subject and follow support's instructions for providing your user ID. We will handle the request within 10 days of verifying your identity and let you know the outcome. Deletion covers sentences, reflection, Nuv and postcard records, records from earlier versions, and first-party usage records linked to your user ID. In-app deletion also clears Dandani data stored on this device. Deleted records cannot be restored. To exercise rights over data already sent to website analytics providers, email the same address.

## 5. Deletion procedures and methods

When a retention period expires or we verify a deletion request, we identify the relevant records and delete them from the service database without delay. Where the law requires retention, we keep those records separately until the required period expires. Records in recovery backups expire after {{보유기간_백업}}. We destroy electronic records at the end of their retention period so they cannot be recovered.

## 6. Safeguards

Personal information sent from the app and website to the production API is encrypted in transit using HTTPS. The Worker uses a database binding to access D1, and administrative API endpoints check authorization.

## 7. Children under 14

Dandani is intended for people aged 14 and over. We do not knowingly collect personal information from children under 14. When we learn that a user is under 14, we delete their information. Parents or guardians who learn that a child used Dandani can contact [support@yetimates.com](mailto:support@yetimates.com).

## 8. Changes to this policy

We will announce changes in the app or on this page at least 7 days before they take effect, or at least 30 days in advance for significant changes.

## 9. Privacy officer

Dandani is operated by {{운영자_성명}} (Yetimates). The privacy officer is {{보호책임자_성명}} ({{보호책임자_직책}}), contact {{연락처}}. Send privacy questions, complaints, and access or deletion requests to [support@yetimates.com](mailto:support@yetimates.com).

[← 단단이로 돌아가기 / Back to Dandani](/)
