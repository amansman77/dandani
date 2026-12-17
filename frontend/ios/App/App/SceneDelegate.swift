import UIKit
import Capacitor

// iOS 27 이상은 UIScene 라이프사이클을 채택하지 않은 앱을 시작 직후 종료한다.
// 창과 루트 화면(CAPBridgeViewController)은 Info.plist의 UISceneStoryboardFile(Main)이 만든다.
// Capacitor 8.0.0에는 SceneDelegateProxy가 없어 URL·유니버설 링크는 기존 ApplicationDelegateProxy로 넘긴다.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        for context in URLContexts {
            _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, open: context.url, options: [:])
        }
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, continue: userActivity, restorationHandler: { _ in })
    }
}
