import SwiftUI

struct GameDetailView: View {
    let game: Game
    @State private var leaderboard: [LeaderboardEntry] = []

    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    // Cover
                    RoundedRectangle(cornerRadius: 14)
                        .fill(
                            LinearGradient(
                                colors: [Theme.orange.opacity(0.5), Theme.surfaceRaised],
                                startPoint: .topLeading, endPoint: .bottomTrailing
                            )
                        )
                        .frame(height: 160)
                        .overlay(
                            Image(systemName: "gamecontroller.fill")
                                .font(.system(size: 60))
                                .foregroundStyle(.white.opacity(0.85))
                        )

                    VStack(alignment: .leading, spacing: 6) {
                        Text(game.name).font(.system(size: 26, weight: .black)).foregroundStyle(Theme.textPrimary)
                        Text(game.category).font(.caption.bold())
                            .foregroundStyle(Theme.orange)
                            .padding(.horizontal, 10).padding(.vertical, 4)
                            .background(Theme.orange.opacity(0.15))
                            .clipShape(Capsule())
                        Text(game.description).font(.subheadline).foregroundStyle(Theme.textSecondary).padding(.top, 4)
                    }

                    Text("LEADERBOARD").font(.caption.bold()).tracking(1.2).foregroundStyle(Theme.textSecondary)
                    Card {
                        if leaderboard.isEmpty {
                            Text("No rankings yet").font(.subheadline).foregroundStyle(Theme.textMuted)
                        } else {
                            VStack(spacing: 12) {
                                ForEach(leaderboard) { entry in
                                    HStack(spacing: 12) {
                                        Text("#\(entry.rank)")
                                            .font(.system(size: 14, weight: .black))
                                            .foregroundStyle(Theme.orange)
                                            .frame(width: 28)
                                        Avatar(name: entry.displayName, size: 36)
                                        VStack(alignment: .leading, spacing: 2) {
                                            Text(entry.displayName).font(.subheadline.bold()).foregroundStyle(Theme.textPrimary)
                                            Text("@\(entry.netid)").font(.caption2).foregroundStyle(Theme.textMuted)
                                        }
                                        Spacer()
                                        Text("\(entry.score)")
                                            .font(.system(.subheadline, design: .monospaced).bold())
                                            .foregroundStyle(Theme.textPrimary)
                                    }
                                }
                            }
                        }
                    }
                }
                .padding(16)
            }
        }
        .navigationTitle(game.name)
        .navigationBarTitleDisplayMode(.inline)
        .task { leaderboard = await MockAPI.shared.leaderboard(slug: game.slug) }
    }
}
