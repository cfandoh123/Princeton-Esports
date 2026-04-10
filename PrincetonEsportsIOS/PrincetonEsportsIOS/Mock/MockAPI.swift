import Foundation

// Async façade over MockDB that mirrors the web client/src/lib/api.js endpoints.
// Uses a 150ms artificial delay to match the web feel.
enum MockAPIError: Error {
    case notFound(String)
    case badRequest(String)
}

final class MockAPI {
    static let shared = MockAPI()
    private let db = MockDB.shared

    private func sleep() async {
        try? await Task.sleep(nanoseconds: 150_000_000)
    }

    // MARK: - Stats / meta

    func stats() async -> Stats {
        await sleep()
        return Stats(
            totalMembers: db.users.count,
            totalGames: db.games.count,
            totalTournaments: db.tournaments.count,
            totalTeams: 6
        )
    }

    func platforms() async -> [Platform] {
        await sleep()
        return db.platforms
    }

    // MARK: - Users

    func me() async throws -> User {
        await sleep()
        guard let me = db.users.first(where: { $0.id == db.meUserId }) else {
            throw MockAPIError.notFound("No mock user")
        }
        return me
    }

    func user(netid: String) async throws -> User {
        await sleep()
        guard let u = db.users.first(where: { $0.netid == netid }) else {
            throw MockAPIError.notFound("User not found")
        }
        return u
    }

    func searchUsers(query: String = "", gameSlug: String? = nil, platform: String? = nil) async -> [User] {
        await sleep()
        let q = query.lowercased().trimmingCharacters(in: .whitespaces)
        return db.users.filter { u in
            if !q.isEmpty {
                let matches = u.netid.lowercased().contains(q) || u.displayName.lowercased().contains(q)
                if !matches { return false }
            }
            if let platform {
                if !u.platforms.contains(where: { $0.name == platform }) { return false }
            }
            if let gameSlug {
                guard let game = db.games.first(where: { $0.slug == gameSlug }) else { return false }
                if !u.games.contains(where: { $0.gameId == game.id }) { return false }
            }
            return true
        }
    }

    func updateMe(displayName: String? = nil, bio: String? = nil) async throws -> User {
        await sleep()
        guard let idx = db.users.firstIndex(where: { $0.id == db.meUserId }) else {
            throw MockAPIError.notFound("No mock user")
        }
        if let displayName { db.users[idx].displayName = displayName }
        if let bio { db.users[idx].bio = bio }
        return db.users[idx]
    }

    func updateMyAvailability(_ slots: Set<AvailabilitySlot>) async throws {
        await sleep()
        guard let idx = db.users.firstIndex(where: { $0.id == db.meUserId }) else {
            throw MockAPIError.notFound("No mock user")
        }
        db.users[idx].availability = slots
    }

    // MARK: - Games

    func games(category: String? = nil) async -> [Game] {
        await sleep()
        if let category { return db.games.filter { $0.category == category } }
        return db.games
    }

    func gameCategories() async -> [String] {
        await sleep()
        return Array(Set(db.games.map { $0.category })).sorted()
    }

    func game(slug: String) async throws -> Game {
        await sleep()
        guard let g = db.games.first(where: { $0.slug == slug }) else {
            throw MockAPIError.notFound("Game not found")
        }
        return g
    }

    // MARK: - Leaderboards

    func leaderboard(slug: String, limit: Int = 50) async -> [LeaderboardEntry] {
        await sleep()
        return Array((db.leaderboards[slug] ?? []).prefix(limit))
    }

    // MARK: - Tournaments

    func tournaments() async -> [Tournament] {
        await sleep()
        return db.tournaments
    }

    // MARK: - Conversations

    func conversations() async throws -> [Conversation] {
        await sleep()
        guard let me = db.users.first(where: { $0.id == db.meUserId }) else {
            throw MockAPIError.notFound("No mock user")
        }
        return db.conversations
            .filter { $0.participantIds.contains(me.id) }
            .map { c in
                var conv = c
                conv.lastMessage = db.messages
                    .last(where: { $0.conversationId == c.id })?
                    .content ?? c.lastMessage
                return conv
            }
            .sorted { $0.id > $1.id }
    }

    func messages(conversationId: Int, limit: Int = 50) async -> [Message] {
        await sleep()
        let filtered = db.messages.filter { $0.conversationId == conversationId }
        return Array(filtered.suffix(limit))
    }

    @discardableResult
    func sendMessage(conversationId: Int, content: String) async throws -> Message {
        await sleep()
        let trimmed = content.trimmingCharacters(in: .whitespaces)
        guard !trimmed.isEmpty else { throw MockAPIError.badRequest("Empty message") }
        guard let me = db.users.first(where: { $0.id == db.meUserId }) else {
            throw MockAPIError.notFound("No mock user")
        }
        let msg = Message(
            id: db.nextMsgId(),
            conversationId: conversationId,
            senderId: me.id,
            senderNetid: me.netid,
            senderName: me.displayName,
            content: trimmed,
            createdAt: Date()
        )
        db.messages.append(msg)
        return msg
    }

    func openDirectConversation(with targetUserId: Int) async throws -> Int {
        await sleep()
        guard let me = db.users.first(where: { $0.id == db.meUserId }) else {
            throw MockAPIError.notFound("No mock user")
        }
        if let existing = db.conversations.first(where: {
            $0.participantIds.sorted() == [me.id, targetUserId].sorted()
        }) { return existing.id }

        let conv = Conversation(
            id: db.nextConvId(),
            name: nil,
            participantIds: [me.id, targetUserId],
            unreadCountByUser: [me.id: 0, targetUserId: 0],
            lastMessage: nil
        )
        db.conversations.append(conv)
        return conv.id
    }
}
