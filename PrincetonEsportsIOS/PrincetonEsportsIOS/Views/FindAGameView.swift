import SwiftUI

struct FindAGameView: View {
    @EnvironmentObject var gameStore: GameStore
    @State private var query: String = ""
    @State private var selectedGameSlug: String? = nil
    @State private var selectedPlatform: String? = nil
    @State private var results: [User] = []

    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()
            VStack(alignment: .leading, spacing: 14) {
                // Search
                HStack {
                    Image(systemName: "magnifyingglass").foregroundStyle(Theme.textMuted)
                    TextField("Search by name or netid", text: $query)
                        .foregroundStyle(Theme.textPrimary)
                        .autocorrectionDisabled()
                        .textInputAutocapitalization(.never)
                        .onSubmit { Task { await search() } }
                }
                .padding(12)
                .background(Theme.surface)
                .overlay(RoundedRectangle(cornerRadius: 10).stroke(Theme.border, lineWidth: 1))
                .clipShape(RoundedRectangle(cornerRadius: 10))
                .padding(.horizontal, 16)

                // Game filter
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        chip("Any game", selected: selectedGameSlug == nil) {
                            selectedGameSlug = nil; Task { await search() }
                        }
                        ForEach(gameStore.games) { g in
                            chip(g.name, selected: selectedGameSlug == g.slug) {
                                selectedGameSlug = g.slug; Task { await search() }
                            }
                        }
                    }
                    .padding(.horizontal, 16)
                }

                // Platform filter
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        chip("Any platform", selected: selectedPlatform == nil) {
                            selectedPlatform = nil; Task { await search() }
                        }
                        ForEach(MockDB.shared.platforms) { p in
                            chip(p.name, selected: selectedPlatform == p.name) {
                                selectedPlatform = p.name; Task { await search() }
                            }
                        }
                    }
                    .padding(.horizontal, 16)
                }

                // Results
                ScrollView {
                    LazyVStack(spacing: 10) {
                        if results.isEmpty {
                            Text("No players match your filters.")
                                .font(.subheadline).foregroundStyle(Theme.textMuted)
                                .padding(.top, 40)
                        } else {
                            ForEach(results) { u in
                                NavigationLink(destination: GamerProfileView(netid: u.netid)) {
                                    playerCard(u)
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                    .padding(16)
                }
            }
        }
        .navigationTitle("Find a Game")
        .task {
            if gameStore.games.isEmpty { await gameStore.load() }
            await search()
        }
    }

    private func search() async {
        results = await MockAPI.shared.searchUsers(query: query, gameSlug: selectedGameSlug, platform: selectedPlatform)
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
    private func playerCard(_ u: User) -> some View {
        Card {
            HStack(spacing: 12) {
                Avatar(name: u.displayName, size: 48, status: u.status)
                VStack(alignment: .leading, spacing: 4) {
                    Text(u.displayName).font(.subheadline.bold()).foregroundStyle(Theme.textPrimary)
                    Text("@\(u.netid)").font(.caption2).foregroundStyle(Theme.textMuted)
                    Text(u.bio).font(.caption).foregroundStyle(Theme.textSecondary).lineLimit(2)
                }
                Spacer()
                Image(systemName: "chevron.right").foregroundStyle(Theme.textMuted)
            }
        }
    }
}
