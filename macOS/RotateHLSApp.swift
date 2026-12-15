import AppKit
import SafariServices
import SwiftUI

@main
struct RotateHLSApp: App {
    var body: some Scene {
        Window("Rotate HLS", id: "safari-setup") {
            SafariSetupView()
        }
        .windowResizability(.contentSize)
    }
}

private struct SafariSetupView: View {
    private let extensionIdentifier = "local.rotatehls.extension"
    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Rotate HLS for Safari")
                .font(.title2.weight(.semibold))
            Text("In Safari, open Settings → Developer and turn on “Allow unsigned extensions”.")
            Text("In Settings → Extensions, turn on “Rotate HLS”. Allow unsigned extensions again every time you restart Safari.")
            Button("Open Extensions Settings") {
                SFSafariApplication.showPreferencesForExtension(withIdentifier: extensionIdentifier) { error in
                    if error != nil {
                        DispatchQueue.main.async {
                            let alert = NSAlert()
                            alert.messageText = String(localized: "Open the settings from Safari")
                            alert.informativeText = String(localized: "In Safari, choose Settings → Extensions. If Rotate HLS doesn’t appear yet, allow unsigned extensions from the Developer tab.")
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
