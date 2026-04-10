import Foundation

@MainActor
final class PresenceStore: ObservableObject {
    @Published var onlineUsers: [User] = []

    func load() async {
        // Frontend-only: derive "online" directly from mock user statuses.
        onlineUsers = MockDB.shared.users.filter { $0.status == .online || $0.status == .busy }
    }

    func setStatus(_ status: PresenceStatus, for userId: Int) {
        if let idx = MockDB.shared.users.firstIndex(where: { $0.id == userId }) {
            MockDB.shared.users[idx].status = status
        }
    }
}
