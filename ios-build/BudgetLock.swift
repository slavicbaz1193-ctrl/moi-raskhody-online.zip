import LocalAuthentication
import Capacitor

@objc(BudgetLockPlugin)
public class BudgetLockPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BudgetLockPlugin"
    public let jsName = "BudgetLock"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "authenticate", returnType: CAPPluginReturnPromise)
    ]
    @objc func authenticate(_ call: CAPPluginCall) {
        let context = LAContext()
        var error: NSError?
        guard context.canEvaluatePolicy(.deviceOwnerAuthentication, error: &error) else {
            call.reject("Device authentication unavailable")
            return
        }
        context.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: "Разблокировать Мои расходы") { success, _ in
            DispatchQueue.main.async { call.resolve(["ok": success]) }
        }
    }
}
@objc(BudgetViewController)
class BudgetViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(BudgetLockPlugin())
    }
}
