import SwiftUI

struct GamesView: View {
    @EnvironmentObject var gameStore: GameStore

    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    // Category filters
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            chip("All", selected: gameStore.selectedCategory == nil) {
                                Task { await gameStore.select(category: nil) }
                            }
                            ForEach(gameStore.categories, id: \.self) { cat in
                                chip(cat, selected: gameStore.selectedCategory == cat) {
                                    Task { await gameStore.select(category: cat) }
                                }
                            }
                        }
                        .padding(.horizontal, 16)
                    }

                    LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 12) {
                        ForEach(gameStore.games) { g in
                            NavigationLink(destination: GameDetailView(game: g)) {
                                gameTile(g)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(.horizontal, 16)
                }
                .padding(.vertical, 16)
            }
        }
        .navigationTitle("Games")
        .task { await gameStore.load() }
    }

    @ViewBuilder
    private func chip(_ title: String, selected: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.caption.bold())
                .padding(.horizontal, 14).padding(.vertical, 8)
                .background(selected ? Theme.orange : Theme.surface)
                .foregroundStyle(selected ? .white : Theme.textSecondary)
                .overlay(Capsule().stroke(Theme.border, lineWidth: selected ? 0 : 1))
                .clipShape(Capsule())
        }
    }

    @ViewBuilder
    private func gameTile(_ g: Game) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            RoundedRectangle(cornerRadius: 10)
                .fill(
                    LinearGradient(
                        colors: [Theme.orange.opacity(0.4), Theme.surfaceRaised],
                        startPoint: .topLeading, endPoint: .bottomTrailing
                    )
                )
                .frame(height: 90)
                .overlay(
                    Image(systemName: "gamecontroller.fill")
                        .font(.system(size: 32))
                        .foregroundStyle(.white.opacity(0.8))
                )

            Text(g.name).font(.subheadline.bold()).foregroundStyle(Theme.textPrimary).lineLimit(1)
            Text(g.category).font(.caption2).foregroundStyle(Theme.textMuted)
        }
        .padding(10)
        .background(Theme.surface)
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(Theme.border, lineWidth: 1))
        .clipShape(RoundedRectangle(cornerRadius: 12))
    }
}
