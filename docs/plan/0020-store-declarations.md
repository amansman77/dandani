# 단단이 스토어 개인정보 선언 입력표

대상은 개인정보 선택지 A를 적용한 iOS 1.1.0과 Android 첫 프로덕션 빌드다. iOS와 Android에서
GA4·PostHog 초기화 및 전송이 없고, 자체 이용 이벤트와 기능 API가 동작하는 버전을 기준으로 한다.
`설정 → 내 데이터 삭제`의 Worker와 앱이 대표 승인 후 함께 출시되는 것을 전제로 한다.
웹도 앱과 같은 자체 이용 분석을 사용하며, 공개 개인정보 처리방침은 앱과 웹에 공통으로 적용된다.

## Apple App Store Connect → App Privacy

| 입력 필드 | 선택값 |
| --- | --- |
| 개인정보 처리방침 URL | `https://dandani.yetimates.com/privacy` |
| 앱에서 데이터를 수집합니까? | 예 |
| 추적에 데이터를 사용합니까? | 아니오 (Tracking: No) |

| 카테고리 → 데이터 유형 | 수집 | 사용자와 연결 | 추적 | 선택할 용도 | 해당 데이터 |
| --- | --- | --- | --- | --- | --- |
| User Content → Other User Content | 예 | 예 (Linked to You) | 아니오 | App Functionality | 직접 쓴 문장 |
| Identifiers → User ID | 예 | 예 (Linked to You) | 아니오 | App Functionality, Analytics | 무작위 사용자 ID |
| Usage Data → Product Interaction | 예 | 예 (Linked to You) | 아니오 | Analytics | 화면 방문·행동, 세션 ID |
| Usage Data → Other Usage Data | 예 | 예 (Linked to You) | 아니오 | App Functionality | 되새기기·누브·엽서 기록 |

Device ID, Diagnostics, Location, Contact Info는 선택하지 않는다. 사용자 ID는 회원가입 없이 생성되지만
서버에서 문장과 활동을 연결하므로 표에 표시한 유형은 모두 사용자와 연결된다.
[Apple App Privacy Details](https://developer.apple.com/app-store/app-privacy-details/)

## Google Play Console → 앱 콘텐츠 → 데이터 보안

| 입력 필드 | 선택값 및 입력 방법 |
| --- | --- |
| 앱이 해당 데이터 유형을 수집하거나 공유합니까? | 예, 수집 |
| 제3자와 공유합니까? | 아니오. Cloudflare에는 서비스 제공을 위한 수탁 처리, 공유 버튼을 통한 전송은 이용자가 시작하는 공유에 해당하는 것을 전제로 한다. 다른 사람들의 아침 표시는 가명과 활성 문장이 함께 표시되므로 문장 저장 전 고지가 Play의 공유 예외를 충족하는지 제출 전에 확인한다. |
| 수집하는 모든 사용자 데이터가 전송 중 암호화됩니까? | 예. 출시 앱의 운영 API는 HTTPS를 사용한다. |
| 이용자가 데이터 삭제를 요청할 방법이 있습니까? | 예. 앱에서 `설정 → 내 데이터 삭제`, 이메일 `support@yetimates.com`. 삭제 기능이 포함된 출시 빌드에서 확인한 뒤 입력한다. |
| 앱에서 계정을 만들 수 있습니까? | 아니오. 앱·브라우저에서 무작위 사용자 ID를 만든다. |
| 삭제 안내 링크가 표시되면 | 삭제 절차가 있는 공개 개인정보 처리방침 `https://dandani.yetimates.com/privacy`를 입력한다. |
| 광고 ID를 사용합니까? | 아니오 |
| 만 14세 미만 대상 여부 | 만 14세 이상 대상이다. 실제 대상으로 삼는 연령대를 콘솔에서 선택한다. |

| 카테고리 → 데이터 유형 | 수집 | 공유 | 일시 처리 | 필수/선택 | 선택할 목적 |
| --- | --- | --- | --- | --- | --- |
| 앱 활동 → 기타 사용자 생성 콘텐츠 | 예 | 아니오 | 아니오 | 선택. 추천 문장으로 진행할 수 있고 직접 쓰기나 엽서 만들기는 선택이다. | 앱 기능 |
| 앱 활동 → 앱 내 상호작용 | 예 | 아니오 | 아니오 | 필수 | 앱 기능, 분석 |
| 기기 또는 기타 ID | 예 | 아니오 | 아니오 | 필수 | 앱 기능, 분석 |

법무 검토표의 ‘기타 인앱 메시지’는 문장 분류 후보였다. Play의 현재 설명은 메시지 예로 채팅을,
기타 사용자 생성 콘텐츠의 예로 이용자 메모와 자유 입력을 든다. 단단이의 직접 쓴 문장은 메모에
가까워 앱 활동에 기재한다. 문장 작성 여부와 무관하게 화면 방문, 기능 동작, 무작위 사용자 ID는 전송된다.
[Google Play 데이터 보안 도움말](https://support.google.com/googleplay/android-developer/answer/10787469)
