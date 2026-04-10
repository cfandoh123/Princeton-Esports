import SwiftUI

struct GamerProfileView: View {
    let netid: String
    @EnvironmentObject var auth: AuthStore
    @EnvironmentObject var chat: ChatStore
    @State private var user: User?
    @State private var isEditing = false

    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()
            ScrollView {
                if let user {
                    VStack(alignment: .leading, spacing: 18) {
                        // Header
                        Card {
                            VStack(spacing: 14) {
                                Avatar(name: user.displayName, size: 84, status: user.status)
                                Text(user.displayName)
                                    .font(.system(size: 22, weight: .black))
                                    .foregroundStyle(Theme.textPrimary)
                                Text("@\(user.netid) · Class of \(user.classYear)")
                                    .font(.caption)
                                    .foregroundStyle(Theme.textSecondary)
                                Text(user.bio)
                                    .font(.subheadline)
                                    .foregroundStyle(Theme.textSecondary)
                                    .multilineTextAlignment(.center)

                                if user.id == auth.user?.id {
                                    Button("Edit Profile") { isEditing = true }
                                        .buttonStyle(SecondaryButtonStyle())
                                } else {
                                    HStack(spacing: 10) {
                                        Button("Message") {
                                            Task { await openDM() }
                                        }
                                        .buttonStyle(PrimaryButtonStyle())
                                        Button("Challenge") {}
                                            .buttonStyle(SecondaryButtonStyle())
                                    }
                                }
                            }
                            .frame(maxWidth: .infinity)
                        }

                        sectionHeader("Platforms")
                        Card {
                            if user.platforms.isEmpty {
                                Text("No platforms").foregroundStyle(Theme.textMuted).font(.subheadline)
                            } else {
                                VStack(alignment: .leading, spacing: 10) {
                                    ForEach(user.platforms) { p in
                                        HStack(spacing: 12) {
                                            Image(systemName: iconFor(p.iconKey))
                                                .foregroundStyle(Theme.orange)
                                                .frame(width: 32, height: 32)
                                                .background(Theme.orange.opacity(0.12))
                                                .clipShape(RoundedRectangle(cornerRadius: 8))
                                            Text(p.name).foregroundStyle(Theme.textPrimary).font(.subheadline.bold())
                                            if !p.gamertag.isEmpty {
                                                Text(p.gamertag).font(.caption).foregroundStyle(Theme.textMuted)
                                            }
                                            Spacer()
                                        }
                                    }
                                }
                            }
                        }

                        sectionHeader("Games & Rankings")
                        Card {
                            if user.games.isEmpty {
                                Text("No games listed").foregroundStyle(Theme.textMuted).font(.subheadline)
                            } else {
                                VStack(alignment: .leading, spacing: 12) {
                                    ForEach(user.games) { g in
                                        HStack {
                                            VStack(alignment: .leading, spacing: 2) {
                                                Text(g.gameName ?? "Game").font(.subheadline.bold()).foregroundStyle(Theme.textPrimary)
                                                Text("\(g.role) · @\(g.inGameName)")
                                                    .font(.caption).foregroundStyle(Theme.textSecondary)
                                            }
                                            Spacer()
                                            Text(g.currentRank)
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

                        sectionHeader("Weekly Availability")
                        Card {
                            WeeklyAvailability(
                                slots: .constant(user.availability),
                                editable: false
                            )
                        }
                    }
                    .padding(16)
                } else {
                    ProgressView().tint(Theme.orange).padding(.top, 80)
                }
            }
        }
        .navigationTitle("Profile")
        .navigationBarTitleDisplayMode(.inline)
        .task { await load() }
        .sheet(isPresented: $isEditing, onDismiss: { Task { await load() } }) {
            if let user { EditProfileView(user: user) }
        }
    }

    private func load() async {
        user = try? await MockAPI.shared.user(netid: netid)
    }

    private func openDM() async {
        guard let me = auth.user, let target = user, target.id != me.id else { return }
        if let convId = try? await MockAPI.shared.openDirectConversation(with: target.id) {
            await chat.fetchConversations()
            chat.setActive(convId)
        }
    }

    private func iconFor(_ key: String) -> String {
        switch key {
        case "pc": return "desktopcomputer"
        case "playstation": return "gamecontroller.fill"
        case "xbox": return "gamecontroller"
        case "switch": return "rectangle.on.rectangle"
        case "mobile": return "iphone"
        default: return "gamecontroller"
        }
    }

    @ViewBuilder
    private func sectionHeader(_ title: String) -> some View {
        Text(title.uppercased())
            .font(.caption.bold())
            .foregroundStyle(Theme.textSecondary)
            .tracking(1.2)
    }
}
