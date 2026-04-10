import Foundation

@MainActor
final class ChatStore: ObservableObject {
    @Published var conversations: [Conversation] = []
    @Published var messagesByConv: [Int: [Message]] = [:]
    @Published var activeConversationId: Int?

    func fetchConversations() async {
        if let convs = try? await MockAPI.shared.conversations() {
            self.conversations = convs
        }
    }

    func fetchMessages(convId: Int) async {
        let msgs = await MockAPI.shared.messages(conversationId: convId)
        messagesByConv[convId] = msgs
    }

    func sendMessage(convId: Int, content: String) async {
        guard let msg = try? await MockAPI.shared.sendMessage(conversationId: convId, content: content) else {
            return
        }
        var existing = messagesByConv[convId] ?? []
        existing.append(msg)
        messagesByConv[convId] = existing
        await fetchConversations()
    }

    func setActive(_ id: Int?) { activeConversationId = id }

    func otherParticipantName(for conv: Conversation, currentUserId: Int) -> String {
        if let name = conv.name { return name }
        let otherId = conv.participantIds.first { $0 != currentUserId } ?? conv.participantIds.first ?? 0
        return MockDB.shared.users.first(where: { $0.id == otherId })?.displayName ?? "Conversation"
    }
}
