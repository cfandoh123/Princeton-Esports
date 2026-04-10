import SwiftUI

struct MainTabView: View {
    @EnvironmentObject var auth: AuthStore

    init() {
        let appearance = UITabBarAppearance()
        appearance.configureWithOpaqueBackground()
        appearance.backgroundColor = UIColor(Theme.surface)
        UITabBar.appearance().standardAppearance = appearance
        UITabBar.appearance().scrollEdgeAppearance = appearance

        let nav = UINavigationBarAppearance()
        nav.configureWithOpaqueBackground()
        nav.backgroundColor = UIColor(Theme.bg)
        nav.titleTextAttributes = [.foregroundColor: UIColor.white]
        nav.largeTitleTextAttributes = [.foregroundColor: UIColor.white]
        UINavigationBar.appearance().standardAppearance = nav
        UINavigationBar.appearance().scrollEdgeAppearance = nav
        UINavigationBar.appearance().compactAppearance = nav
    }

    var body: some View {
        TabView {
            NavigationStack { DashboardView() }
                .tabItem { Label("Home", systemImage: "house.fill") }

            NavigationStack { GamesView() }
                .tabItem { Label("Games", systemImage: "gamecontroller.fill") }

            NavigationStack { FindAGameView() }
                .tabItem { Label("Find", systemImage: "magnifyingglass") }

            NavigationStack { ChatListView() }
                .tabItem { Label("Chat", systemImage: "message.fill") }

            NavigationStack {
                if let me = auth.user {
                    GamerProfileView(netid: me.netid)
                } else {
                    Text("Sign in").foregroundStyle(Theme.textSecondary)
                }
            }
            .tabItem { Label("Me", systemImage: "person.crop.circle.fill") }
        }
        .tint(Theme.orange)
    }
}
