import AppKit
import SafariServices
import SwiftUI

@main
struct GiroHLSApp: App {
    var body: some Scene {
        Window("Giro HLS", id: "safari-setup") {
            SafariSetupView()
        }
        .windowResizability(.contentSize)
    }
}

private struct SafariSetupView: View {
    private let extensionIdentifier = "local.diego.girohls.extension"
    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Giro HLS para Safari")
                .font(.title2.weight(.semibold))
            Text("En Safari, abre Configuración → Desarrollador y activa «Permitir extensiones sin firmar».")
            Text("En Configuración → Extensiones, activa «Giro HLS». Vuelve a permitir extensiones sin firmar cada vez que reinicies Safari.")
            Button("Abrir configuración de extensiones") {
                SFSafariApplication.showPreferencesForExtension(withIdentifier: extensionIdentifier) { error in
                    if error != nil {
                        DispatchQueue.main.async {
                            let alert = NSAlert()
                            alert.messageText = "Abre la configuración desde Safari"
                            alert.informativeText = "En Safari, elige Configuración → Extensiones. Si Giro HLS aún no aparece, permite las extensiones sin firmar desde la pestaña Desarrollador."
                            alert.runModal()
                        }
                    }
                }
            }
            .buttonStyle(.borderedProminent)
        }
        .padding(28)
        .frame(width: 460)
    }
}
