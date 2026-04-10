import SwiftUI

struct DashboardView: View {
    @EnvironmentObject var auth: AuthStore
    @EnvironmentObject var presence: PresenceStore
    @EnvironmentObject var chat: ChatStore
    @State private var tournaments: [Tournament] = []
    @State private var topValorant: [LeaderboardEntry] = []

    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()

            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    // Greeting
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Welcome back,")
                            .font(.subheadline)
                            .foregroundStyle(Theme.textSecondary)
                        Text(auth.user?.displayName ?? "Gamer")
                            .font(.system(size: 28, weight: .black))
                            .foregroundStyle(Theme.textPrimary)
                    }

                    StatsBar()

                    sectionHeader("Online Now")
                    Card {
                        VStack(alignment: .leading, spacing: 12) {
                            if presence.onlineUsers.isEmpty {
                                Text("No one online").font(.subheadline).foregroundStyle(Theme.textMuted)
                            } else {
                                ForEach(presence.onlineUsers) { u in
                                    NavigationLink(destination: GamerProfileView(netid: u.netid)) {
                                        HStack(spacing: 12) {
                                            Avatar(name: u.displayName, size: 40, status: u.status)
                                            VStack(alignment: .leading, spacing: 2) {
                                                Text(u.displayName).foregroundStyle(Theme.textPrimary).font(.subheadline.bold())
                                                Text("@\(u.netid)").font(.caption).foregroundStyle(Theme.textMuted)
                                            }
                                            Spacer()
                                            StatusBadge(status: u.status)
                                        }
                                    }
                                    .buttonStyle(.plain)
                                }
                            }
                        }
                    }

                    sectionHeader("VALORANT Leaderboard")
                    Card {
                        VStack(spacing: 10) {
                            if topValorant.isEmpty {
                                Text("No rankings yet").font(.subheadline).foregroundStyle(Theme.textMuted)
                            } else {
                                ForEach(topValorant) { entry in
                                    HStack(spacing: 12) {
                                        Text("#\(entry.rank)")
                                            .font(.system(size: 14, weight: .black))
                                            .foregroundStyle(Theme.orange)
                                            .frame(width: 28)
                                        Avatar(name: entry.displayName, size: 32)
                                        Text(entry.displayName).font(.subheadline).foregroundStyle(Theme.textPrimary)
                                        Spacer()
                                        Text("\(entry.score)").font(.system(.subheadline, design: .monospaced)).foregroundStyle(Theme.textSecondary)
                                    }
                                }
                            }
                        }
                    }

                    sectionHeader("Upcoming Tournaments")
                    VStack(spacing: 10) {
                        ForEach(tournaments) { t in
                            Card {
                                HStack {
                                    VStack(alignment: .leading, spacing: 4) {
                                        Text(t.title).font(.headline).foregroundStyle(Theme.textPrimary)
                                        Text(t.gameSlug.replacingOccurrences(of: "-", with: " ").capitalized)
                                            .font(.caption).foregroundStyle(Theme.textSecondary)
                                        Text(t.startsAt.formatted(date: .abbreviated, time: .shortened))
                                            .font(.caption).foregroundStyle(Theme.textMuted)
                                    }
                                    Spacer()
                                    Text(t.status)
                                        .font(.caption.bold())
                                        .padding(.horizontal, 10).padding(.vertical, 5)
                                        .background(Theme.orange.opacity(0.18))
                                        .foregroundStyle(Theme.orange)
                                        .clipShape(Capsule())
                                }
                            }
                        }
                    }
                }
                .padding(16)
            }
        }
        .navigationTitle("Dashboard")
        .navigationBarTitleDisplayMode(.inline)
        .task {
            await presence.load()
            tournaments = await MockAPI.shared.tournaments()
            topValorant = await MockAPI.shared.leaderboard(slug: "valorant", limit: 5)
        }
    }

    @ViewBuilder
    private func sectionHeader(_ title: String) -> some View {
        Text(title.uppercased())
            .font(.caption.bold())
            .foregroundStyle(Theme.textSecondary)
            .tracking(1.2)
            .padding(.top, 6)
    }
}
