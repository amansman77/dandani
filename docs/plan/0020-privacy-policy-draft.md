# 개인정보 처리방침 개정안

## 게시 전 확인

- 2026-12-04 대표 결정에 따라 앱·웹의 자체 이용 기록, 데이터 삭제 기능, 365일 자동 삭제가 적용된 상태를 기준으로 한다.
- 문의와 권리 행사 요청은 법정 보존 의무가 있는 경우를 제외하고 처리 완료 후 지체 없이 삭제한다.
- 과거 IP·브라우저 정보 정리와 검증이 완료되면 두 공개 경로와 아래 전문에서 `TODO-after-cleanup` 양쪽 언어 문장을 본문에 반영한다.

## 개인정보 처리방침 전문

# 단단이 개인정보 처리방침

시행일 2026-12-04

Yetimates가 운영하는 단단이는 필요한 문장을 골라 매일 아침 되새길 수 있는 서비스입니다. 회원가입 없이 이용할 수 있으며, 앱이나 브라우저에 저장된 무작위 사용자 ID로 기록을 연결합니다. 서비스 이용을 위해 이름, 이메일 주소, 전화번호를 입력받지 않습니다.

## 1. 처리 목적, 항목, 보유기간

| 처리 목적 | 처리 항목 | 보유기간 |
| --- | --- | --- |
| 이용자 및 기록 식별 | 무작위 사용자 ID | 이용자가 삭제할 때까지 |
| 문장 저장과 기록 제공, 다른 사람들의 아침 표시 | 작성하거나 고른 문장, 활성·은퇴 상태와 날짜 | 이용자가 삭제할 때까지 |
| 되새기기와 누브 장부 제공 | 되새긴 날짜, 누브 내역과 누브 수, 누브 날짜 기준 시간대와 봉인용 식별값. 날짜 계산에 기기 시각과 시간대를 사용합니다. | 이용자가 삭제할 때까지 |
| 엽서 발행과 엽서함 제공 | 엽서에 담긴 문장, 날짜, 발행번호, 되새긴 일수, 배경과 저장 상태. 이전 버전에서 작성한 실천 기록과 그 내용도 포함됩니다. | 이용자가 삭제할 때까지 |
| 서비스 이용 분석 및 개선 | 사용자·세션 ID, 화면 방문과 행동, 문장 ID·되새긴 일수 등 관련 값, 유입 캠페인 정보, 운영체제 계열 | 수집일로부터 1년 (매일 자동 삭제). 단, 되새긴 일수 계산에 쓰는 방문 날짜는 1년이 지나면 다른 항목을 지우고 사용자 ID와 날짜만 남겨, 이용자가 삭제할 때까지 보관합니다. |
| 문의 및 권리 행사 처리 | 이용자가 이메일로 제공한 연락처, 요청 내용 및 확인에 필요한 정보 | 처리 완료 후 지체 없이 삭제 (법령상 보존 의무가 있는 경우 해당 기간까지) |

새 자체 이용 기록에는 접속 IP 주소를 저장하지 않으며, User-Agent에서 운영체제 계열만 추출해 저장합니다.

2026년 12월 4일 이전에는 자체 이용 기록에 접속 IP 주소와 전체 브라우저 정보를 저장했으며, 2026년 12월 4일에 IP 주소를 삭제하고 브라우저 정보를 운영체제 계열로 바꿨습니다. 복구용 이력과 작업 전 백업에 남은 사본은 7일 안에 삭제됩니다. 2026년 12월 이전에 배포된 앱 버전(iOS 1.0.2, Android 1.0.2 이하)은 업데이트 전까지 Google Analytics와 PostHog로 이용 통계를 전송할 수 있습니다. 최신 버전으로 업데이트하면 전송이 중단됩니다.

## 2. 다른 사람들의 아침에 표시되는 정보

직접 쓰거나 고른 문장 중 현재 되새기고 있는 문장은, 다른 이용자가 둘러볼 수 있도록 단단이가 만든 가명, 그 문장을 되새긴 일수와 함께 표시됩니다. **이름·연락처 등 개인을 알아볼 수 있는 내용을 문장에 쓰지 마세요.** 문장을 바꾸거나 해당 문장이 은퇴하면 이전 문장은 새 조회 결과에 표시되지 않습니다. 삭제가 완료되면 저장된 문장이 삭제되어 새 조회 결과에서 즉시 내려갑니다. 이미 다른 이용자가 캡처·공유한 내용은 저희가 삭제할 수 없습니다.

## 3. 처리위탁 및 국외 이전

서비스 운영을 위해 아래와 같이 개인정보 처리를 위탁하며, 이 과정에서 개인정보가 국외로 이전될 수 있습니다. 이전받는 업체에 대한 문의는 [단단이 지원팀](mailto:support@yetimates.com)으로 보내 주세요.

| 수탁자 | 이전 국가 | 이전 항목 | 시기·방법 | 목적 | 보유기간 |
| --- | --- | --- | --- | --- | --- |
| [Cloudflare, Inc.](https://www.cloudflare.com/privacypolicy/) | 미국 등 Cloudflare 데이터센터 소재국 | 무작위 사용자 ID, 작성·선택한 문장, 되새기기·누브·엽서 기록, 자체 이용 기록 | 앱·웹 이용 시 HTTPS로 수시 전송 | 서비스 요청 처리 및 Cloudflare D1 저장 | 제1절의 항목별 보유기간 |

개인정보 보호법 제28조의8 제1항에 따라 이용자와의 계약 이행에 필요한 개인정보 처리위탁·보관을 위해 국외로 이전하며, 그 내용을 이 처리방침에 공개합니다. Cloudflare로의 이전을 거부하려면 앱과 웹사이트 이용을 중단하거나 제4절에 따라 삭제를 요청하실 수 있습니다. Cloudflare로의 이전 없이 서비스를 이용할 수 없습니다.

단단이는 앱과 웹에서 서비스 이용 분석을 위해 단단이 자체 이용 기록을 처리합니다.

이용자가 직접 공유를 선택할 때만 문장·링크·엽서 이미지가 선택한 서비스로 전달됩니다. 저희가 먼저 제3자에게 제공하지 않습니다.

## 4. 정보주체 권리와 행사 방법

데이터를 삭제하려면 먼저 앱 또는 웹에서 **설정 → 내 데이터 삭제**를 이용해 주세요. 열람·정정·삭제·처리정지·동의 철회 요청은 [support@yetimates.com](mailto:support@yetimates.com)으로도 보낼 수 있습니다.

이메일로 삭제를 요청하려면 제목에 **삭제 요청**을 적고, 지원팀의 안내에 따라 사용자 ID와 앱 화면 캡처(예: 문장 기록 화면)를 보내 주세요. 지원팀은 화면 캡처로 본인 확인을 거친 후 삭제하며, 확인 후 10일 이내에 요청을 처리하고 결과를 알려 드립니다. 삭제 범위는 사용자 ID와 이에 연결되는 문장, 되새기기·누브·엽서, 이전 버전 기록 및 자체 이용 기록입니다. 앱에서 삭제하면 이 기기의 단단이 저장 데이터도 지워집니다. 이용자는 단단이에서 삭제한 기록을 복구할 수 없습니다.

## 5. 파기 절차와 방법

보유기간이 지나거나 삭제 요청이 확인되면 해당 항목을 확인한 뒤 서비스 데이터베이스에서 지체 없이 삭제합니다. 법령에 따라 보존해야 하는 항목은 해당 기간 동안 별도로 보관한 뒤 파기합니다. Workers Free 요금제에서 Cloudflare D1의 시점 복구 이력(Time Travel)은 7일간 보관되며, 삭제된 데이터는 삭제일로부터 7일이 지나면 복구 이력에서도 제거됩니다.

## 6. 안전성 확보조치

앱과 웹사이트에서 운영 API로 전송하는 개인정보는 HTTPS로 암호화합니다. D1은 Worker의 데이터베이스 바인딩을 통해 접근하고, 운영용 API는 권한 확인을 거칩니다.

## 7. 만 14세 미만 아동

단단이는 만 14세 이상 이용자를 대상으로 합니다. 만 14세 미만 아동의 개인정보를 알고 수집하지 않으며, 만 14세 미만으로 확인되는 경우 해당 정보를 삭제합니다. 보호자께서 아동이 이용한 사실을 알게 되면 [support@yetimates.com](mailto:support@yetimates.com)으로 연락해 주세요.

## 8. 처리방침 변경 고지

내용이 바뀌면 시행 7일 전(중요한 변경은 30일 전)까지 앱 안 또는 이 페이지에 공지합니다.

## 9. 개인정보 보호책임자

단단이 운영자와 개인정보 보호책임자는 황호성(Yetimates 대표)입니다. 개인정보 관련 문의·불만·열람·삭제 요청은 [support@yetimates.com](mailto:support@yetimates.com)으로 보내 주세요.

# Privacy Policy

Effective date December 4, 2026

Dandani, operated by Yetimates, helps you choose a sentence and reflect on it each morning. You can use it without creating an account. A randomly generated user ID stored by your app or browser links your records. We do not ask you to enter a name, email address, or phone number to use the service.

## 1. Purposes, data, and retention

| Purpose | Data processed | Retention |
| --- | --- | --- |
| Identify users and link records | Randomly generated user ID | Until you delete it |
| Manage sentences and histories, and show community phrases | Sentences you write or choose, active or retired status, and dates | Until you delete it |
| Provide reflections and the Nuv ledger | Reflection dates, Nuv transactions and totals, Nuv time zone, and a value used to seal the ledger. We use device time and time zone to calculate dates. | Until you delete it |
| Issue postcards and provide saved postcards | Sentence, date, issue number, reflection days, background and saved status. This includes practice records and their content from earlier versions. | Until you delete it |
| Analyze and improve the service | User and session IDs, screen visits and actions, details such as sentence ID and reflection days, referral campaign, and operating system family | One year from collection (deleted automatically each day). Visit dates used to count reflection days keep only the user ID and date after one year, until you delete your data. |
| Respond to inquiries and rights requests | Contact details, request details and verification information you provide by email | Deleted without delay after the request is resolved, unless the law requires longer retention |

New first-party usage records store the operating system family derived from the User-Agent. They do not store the connection IP address.

Before December 4, 2026, we stored connection IP addresses and full browser information in first-party usage records. On December 4, 2026 we deleted the IP addresses and reduced browser information to the operating system family. Copies in recovery history and in the pre-change backup are deleted within 7 days. App versions released before December 2026 (iOS 1.0.2, Android 1.0.2 and earlier) may send usage statistics to Google Analytics and PostHog until you update. Updating to the latest version stops this.

## 2. Community phrases

To help other users discover sentences, we may show the sentence you are currently reflecting on, whether you chose it or wrote it. It appears with a generated pseudonym and the number of days you have reflected on it. **Do not include identifying information such as names or contact details in a sentence.** Once you change or retire a sentence, it stops appearing in new community results. Once deletion is complete, the stored sentence is removed from new results immediately. We cannot remove copies other users have already captured or shared.

## 3. Service providers and international transfers

We entrust the processing below to service providers to operate Dandani. This may involve international transfers. For questions about recipients, email [Dandani support](mailto:support@yetimates.com).

| Processor | Destination | Data | Timing and method | Purpose | Retention |
| --- | --- | --- | --- | --- | --- |
| [Cloudflare, Inc.](https://www.cloudflare.com/privacypolicy/) | United States and other countries where Cloudflare operates data centers | Randomly generated user ID, sentences you write or choose, reflection, Nuv and postcard records, and first-party usage records | Sent over HTTPS during app and website use | Process service requests and store data in Cloudflare D1 | Periods listed in section 1 |

Under Article 28-8(1) of the Personal Information Protection Act, we disclose in this policy that we transfer personal information overseas for outsourced processing and storage necessary to perform our contract with you. You can decline transfers to Cloudflare by stopping use of the app and website or by requesting deletion as described in section 4. Those transfers are required to provide the service.

Dandani processes first-party usage records to analyze how people use the app and website.

When you choose to share, the sentence, link, or postcard image is sent to the service you select. We do not initiate those transfers.

## 4. Your rights and how to exercise them

To delete your data, first use **Settings → Delete my data** (설정 → 내 데이터 삭제) in the app or on the website. You can also email [support@yetimates.com](mailto:support@yetimates.com) to request access, correction, deletion, suspension of processing, or withdrawal of consent.

For deletion by email, use **Deletion request** as the subject and follow support’s instructions for sending your user ID and a screenshot from the app (for example, the phrase history screen). Support verifies your identity using the screenshot before deleting your data. We will handle the request and let you know the outcome within 10 days of verification. Deletion covers your user ID and linked sentences, reflections, Nuv and postcard records, records from earlier versions, and first-party usage records. In-app deletion also clears Dandani data stored on this device. You cannot restore deleted records through Dandani.

## 5. Deletion procedures and methods

When a retention period expires or we verify a deletion request, we identify the relevant records and delete them from the service database without delay. Where the law requires retention, we keep those records separately until the required period expires, then destroy them. On the Workers Free plan, Cloudflare D1 keeps seven days of point-in-time recovery history (Time Travel). Deleted data drops out of that history seven days after deletion.

## 6. Safeguards

Personal information sent from the app and website to the production API is encrypted in transit using HTTPS. The Worker uses a database binding to access D1, and administrative API endpoints check authorization.

## 7. Children under 14

Dandani is intended for people aged 14 and over. We do not knowingly collect personal information from children under 14. When we learn that a user is under 14, we delete their information. Parents or guardians who learn that a child used Dandani can contact [support@yetimates.com](mailto:support@yetimates.com).

## 8. Changes to this policy

We will announce changes in the app or on this page at least 7 days before they take effect, or at least 30 days in advance for significant changes.

## 9. Privacy officer

Hosung Hwang (Representative, Yetimates) operates Dandani and serves as its privacy officer. Send privacy questions, complaints, and access or deletion requests to [support@yetimates.com](mailto:support@yetimates.com).

[← 단단이로 돌아가기 / Back to Dandani](/)
