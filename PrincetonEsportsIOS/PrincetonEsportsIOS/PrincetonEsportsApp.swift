import SwiftUI

@main
struct PrincetonEsportsApp: App {
    @StateObject private var auth = AuthStore()
    @StateObject private var chat = ChatStore()
    @StateObject private var games = GameStore()
    @StateObject private var presence = PresenceStore()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(auth)
                .environmentObject(chat)
                .environmentObject(games)
                .environmentObject(presence)
                .preferredColorScheme(.dark)
                .task { await auth.checkAuth() }
        }
    }
}

struct RootView: View {
    @EnvironmentObject var auth: AuthStore

    var body: some View {
        Group {
            if auth.loading {
                ZStack {
                    Theme.bg.ignoresSafeArea()
                    ProgressView().tint(Theme.orange)
                }
            } else if auth.authenticated {
                MainTabView()
            } else {
                LandingView()
            }
        }
    }
}
