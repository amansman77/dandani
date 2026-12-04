# 웹에서 외부 이용 분석을 제거할 때 반영할 문안

[웹 분석 제거 패치](0020-web-no-third-party-analytics.patch)는 GA4 로더, PostHog 초기화·전송·의존성을 제거한다.
적용 시 앱과 웹은 계속 자체 이용 기록을 보낸다. 아래 문안은 패치를 적용한 빌드와 함께 반영한다.
[개인정보 처리방침 개정안](0020-privacy-policy-draft.md)과 두 공개 HTML 파일에 같은 내용을 반영한다.

## 제1절 처리 목적, 항목, 보유기간

두 언어의 표에서 GA4와 PostHog 웹 이용 분석 행을 제거한다. 과거 웹 분석 처리 이력은 아래 제3절 안내에 남긴다.

## 제3절 처리위탁 및 국외 이전

두 언어의 국외 이전 표에서 GA4와 PostHog 행을 제거한다. 외부 분석과 브라우저 거부 방법을 안내하는
문단은 아래 문장으로 바꾼다. Cloudflare 행 및 안내, 사용자가 선택한 공유에 관한 문단은 유지한다.

> 단단이는 앱과 웹에서 서비스 이용 분석을 위해 단단이 자체 이용 기록을 처리합니다. GA4와 PostHog에는 새 이용 기록을 전송하지 않습니다. 웹에서 이전에 전송된 기록은 해당 업체의 보유기간(GA4 {{보유기간_GA4}}, PostHog {{보유기간_PostHog}})에 따라 처리되며, 관련 권리는 제4절에 따라 행사할 수 있습니다.

> Dandani processes first-party usage records to analyze how people use the app and website. Dandani no longer sends new usage records to GA4 or PostHog. Website data previously sent to those providers follows their retention periods (GA4 {{보유기간_GA4}}, PostHog {{보유기간_PostHog}}). You can exercise your rights over those records as described in section 4.

## 제4절 정보주체 권리와 행사 방법

마지막 문장을 아래 문장으로 바꾼다.

> 웹 분석 중단 전에 GA4 또는 PostHog에 전송된 정보에 대해 권리를 행사하려면 [support@yetimates.com](mailto:support@yetimates.com)으로 요청해 주세요.

> To exercise rights over data sent to GA4 or PostHog before third-party website analytics ended, email [support@yetimates.com](mailto:support@yetimates.com).
