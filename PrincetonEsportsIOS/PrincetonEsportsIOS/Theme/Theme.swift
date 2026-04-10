import SwiftUI

// Mirrors the web app's dark theme with Princeton orange accents.
enum Theme {
    static let orange = Color(red: 1.0, green: 0.42, blue: 0.0)          // #FF6B00
    static let orangeBright = Color(red: 1.0, green: 0.55, blue: 0.16)   // #FF8C29
    static let bg = Color(red: 0.051, green: 0.051, blue: 0.051)         // #0D0D0D
    static let surface = Color(red: 0.09, green: 0.09, blue: 0.10)       // #17171A
    static let surfaceRaised = Color(red: 0.13, green: 0.13, blue: 0.15) // #222227
    static let border = Color.white.opacity(0.08)
    static let textPrimary = Color.white
    static let textSecondary = Color.white.opacity(0.65)
    static let textMuted = Color.white.opacity(0.4)
    static let success = Color(red: 0.26, green: 0.78, blue: 0.47)       // online
    static let warning = Color(red: 1.0, green: 0.78, blue: 0.25)        // busy
}

struct Card<Content: View>: View {
    let content: Content
    init(@ViewBuilder content: () -> Content) { self.content = content() }
    var body: some View {
        content
            .padding(16)
            .background(Theme.surface)
            .overlay(
                RoundedRectangle(cornerRadius: 14)
                    .stroke(Theme.border, lineWidth: 1)
            )
            .clipShape(RoundedRectangle(cornerRadius: 14))
    }
}

struct PrimaryButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: 16, weight: .semibold))
            .foregroundStyle(.white)
            .padding(.vertical, 12)
            .padding(.horizontal, 20)
            .frame(maxWidth: .infinity)
            .background(
                LinearGradient(
                    colors: [Theme.orange, Theme.orangeBright],
                    startPoint: .leading, endPoint: .trailing
                )
            )
            .clipShape(RoundedRectangle(cornerRadius: 10))
            .opacity(configuration.isPressed ? 0.85 : 1)
    }
}

struct SecondaryButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: 16, weight: .semibold))
            .foregroundStyle(Theme.textPrimary)
            .padding(.vertical, 12)
            .padding(.horizontal, 20)
            .frame(maxWidth: .infinity)
            .background(Theme.surfaceRaised)
            .overlay(
                RoundedRectangle(cornerRadius: 10)
                    .stroke(Theme.border, lineWidth: 1)
            )
            .clipShape(RoundedRectangle(cornerRadius: 10))
            .opacity(configuration.isPressed ? 0.85 : 1)
    }
}
