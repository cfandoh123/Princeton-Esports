import SwiftUI

struct LandingView: View {
    @EnvironmentObject var auth: AuthStore
    @State private var stats = Stats(totalMembers: 0, totalGames: 0, totalTournaments: 0, totalTeams: 0)

    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()

            ScrollView {
                VStack(spacing: 32) {
                    // Logo
                    HStack(spacing: 6) {
                        Text("PRINCETON").font(.system(size: 16, weight: .black)).foregroundStyle(Theme.textPrimary)
                        Text("ESPORTS").font(.system(size: 16, weight: .black)).foregroundStyle(Theme.orange)
                    }
                    .padding(.top, 24)

                    // Hero
                    VStack(spacing: 12) {
                        Text("Game Together,")
                            .font(.system(size: 36, weight: .black))
                            .foregroundStyle(Theme.textPrimary)
                        Text("Rise Together")
                            .font(.system(size: 36, weight: .black))
                            .foregroundStyle(Theme.orange)
                        Text("Connect with fellow Princeton gamers, find your next teammate, compete in tournaments, and climb the leaderboards.")
                            .font(.system(size: 15))
                            .foregroundStyle(Theme.textSecondary)
                            .multilineTextAlignment(.center)
                            .padding(.top, 8)
                    }
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 24)

                    Button("Enter Demo") { auth.login() }
                        .buttonStyle(PrimaryButtonStyle())
                        .padding(.horizontal, 48)

                    // Stats bar
                    HStack(spacing: 12) {
                        statTile("\(stats.totalMembers)", "Members")
                        statTile("\(stats.totalGames)", "Games")
                        statTile("\(stats.totalTournaments)", "Tournaments")
                        statTile("\(stats.totalTeams)", "Teams")
                    }
                    .padding(.horizontal, 16)

                    // Features
                    VStack(spacing: 12) {
                        featureCard(icon: "gamecontroller.fill", title: "Gamer Profiles",
                                    body: "Showcase your games, ranks, platforms, and availability.")
                        featureCard(icon: "message.fill", title: "Real-Time Chat",
                                    body: "Message gamers directly or create group chats for your squad.")
                        featureCard(icon: "trophy.fill", title: "Tournaments",
                                    body: "Compete in organized tournaments with automated brackets.")
                    }
                    .padding(.horizontal, 16)

                    Text("Built for the Princeton Gaming Community")
                        .font(.caption)
                        .foregroundStyle(Theme.textMuted)
                        .padding(.vertical, 24)
                }
            }
        }
        .task { stats = await MockAPI.shared.stats() }
    }

    @ViewBuilder
    private func statTile(_ value: String, _ label: String) -> some View {
        VStack(spacing: 4) {
            Text(value).font(.system(size: 22, weight: .black)).foregroundStyle(Theme.orange)
            Text(label).font(.caption).foregroundStyle(Theme.textSecondary)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 14)
        .background(Theme.surface)
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(Theme.border, lineWidth: 1))
        .clipShape(RoundedRectangle(cornerRadius: 12))
    }

    @ViewBuilder
    private func featureCard(icon: String, title: String, body: String) -> some View {
        Card {
            HStack(alignment: .top, spacing: 14) {
                Image(systemName: icon)
                    .font(.system(size: 26))
                    .foregroundStyle(Theme.orange)
                    .frame(width: 44, height: 44)
                    .background(Theme.orange.opacity(0.12))
                    .clipShape(RoundedRectangle(cornerRadius: 10))
                VStack(alignment: .leading, spacing: 4) {
                    Text(title).font(.headline).foregroundStyle(Theme.textPrimary)
                    Text(body).font(.subheadline).foregroundStyle(Theme.textSecondary)
                }
                Spacer()
            }
        }
    }
}
