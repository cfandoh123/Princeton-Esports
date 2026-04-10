import SwiftUI

struct EditProfileView: View {
    @Environment(\.dismiss) private var dismiss
    @EnvironmentObject var auth: AuthStore

    let user: User
    @State private var displayName: String
    @State private var bio: String
    @State private var slots: Set<AvailabilitySlot>
    @State private var saving = false

    init(user: User) {
        self.user = user
        _displayName = State(initialValue: user.displayName)
        _bio = State(initialValue: user.bio)
        _slots = State(initialValue: user.availability)
    }

    var body: some View {
        NavigationStack {
            ZStack {
                Theme.bg.ignoresSafeArea()
                ScrollView {
                    VStack(alignment: .leading, spacing: 18) {
                        Text("DISPLAY NAME").font(.caption.bold()).foregroundStyle(Theme.textSecondary).tracking(1.2)
                        TextField("Display name", text: $displayName)
                            .textFieldStyle(.plain)
                            .padding(12)
                            .background(Theme.surface)
                            .overlay(RoundedRectangle(cornerRadius: 10).stroke(Theme.border, lineWidth: 1))
                            .clipShape(RoundedRectangle(cornerRadius: 10))
                            .foregroundStyle(Theme.textPrimary)

                        Text("BIO").font(.caption.bold()).foregroundStyle(Theme.textSecondary).tracking(1.2)
                        TextField("Tell other gamers about you", text: $bio, axis: .vertical)
                            .lineLimit(3...6)
                            .textFieldStyle(.plain)
                            .padding(12)
                            .background(Theme.surface)
                            .overlay(RoundedRectangle(cornerRadius: 10).stroke(Theme.border, lineWidth: 1))
                            .clipShape(RoundedRectangle(cornerRadius: 10))
                            .foregroundStyle(Theme.textPrimary)

                        Text("AVAILABILITY").font(.caption.bold()).foregroundStyle(Theme.textSecondary).tracking(1.2)
                        Card {
                            WeeklyAvailability(slots: $slots, editable: true)
                        }

                        Button(saving ? "Saving..." : "Save Changes") {
                            Task { await save() }
                        }
                        .buttonStyle(PrimaryButtonStyle())
                        .disabled(saving)
                    }
                    .padding(16)
                }
            }
            .navigationTitle("Edit Profile")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }.tint(Theme.orange)
                }
            }
        }
    }

    private func save() async {
        saving = true
        _ = try? await MockAPI.shared.updateMe(displayName: displayName, bio: bio)
        try? await MockAPI.shared.updateMyAvailability(slots)
        await auth.refreshProfile()
        saving = false
        dismiss()
    }
}
