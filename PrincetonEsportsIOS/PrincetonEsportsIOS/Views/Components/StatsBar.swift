import SwiftUI

struct StatsBar: View {
    @State private var stats = Stats(totalMembers: 0, totalGames: 0, totalTournaments: 0, totalTeams: 0)

    var body: some View {
        HStack(spacing: 10) {
            tile("\(stats.totalMembers)", "Members")
            tile("\(stats.totalGames)", "Games")
            tile("\(stats.totalTournaments)", "Tournaments")
            tile("\(stats.totalTeams)", "Teams")
        }
        .task { stats = await MockAPI.shared.stats() }
    }

    @ViewBuilder
    private func tile(_ value: String, _ label: String) -> some View {
        VStack(spacing: 4) {
            Text(value).font(.system(size: 20, weight: .black)).foregroundStyle(Theme.orange)
            Text(label).font(.caption2).foregroundStyle(Theme.textSecondary).lineLimit(1)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 12)
        .background(Theme.surface)
        .overlay(RoundedRectangle(cornerRadius: 10).stroke(Theme.border, lineWidth: 1))
        .clipShape(RoundedRectangle(cornerRadius: 10))
    }
}
