import Foundation

// MARK: - Core domain models (mirrors client/src/mock/db.js shape)

struct Platform: Identifiable, Hashable, Codable {
    let id: Int
    let name: String
    let iconKey: String
}

struct UserPlatform: Identifiable, Hashable, Codable {
    var id: Int { platformId }
    let platformId: Int
    let name: String
    let iconKey: String
    var gamertag: String
}

struct UserGame: Identifiable, Hashable, Codable {
    var id: Int { gameId }
    let gameId: Int
    var currentRank: String
    var role: String
    var inGameName: String
    var gameName: String?
    var gameSlug: String?
}

// 7 days * 48 half-hour slots. Stored as "day-slot" keys (e.g. "2-14")
typealias AvailabilitySlot = String

struct User: Identifiable, Hashable, Codable {
    let id: Int
    let netid: String
    var displayName: String
    var avatarUrl: String?
    var bio: String
    var classYear: Int
    var platforms: [UserPlatform]
    var games: [UserGame]
    var availability: Set<AvailabilitySlot>
    var status: PresenceStatus = .offline
}

enum PresenceStatus: String, Codable {
    case online, busy, offline
}

struct Game: Identifiable, Hashable, Codable {
    let id: Int
    let slug: String
    let name: String
    let category: String
    let coverUrl: String?
    let description: String
}

struct LeaderboardEntry: Identifiable, Hashable, Codable {
    let id: Int
    let userId: Int
    let netid: String
    let displayName: String
    let score: Int
    let rank: Int
}

struct Tournament: Identifiable, Hashable, Codable {
    let id: Int
    let title: String
    let gameSlug: String
    let startsAt: Date
    let status: String
}

struct Conversation: Identifiable, Hashable, Codable {
    let id: Int
    var name: String?
    var participantIds: [Int]
    var unreadCountByUser: [Int: Int]
    var lastMessage: String?
}

struct Message: Identifiable, Hashable, Codable {
    let id: Int
    let conversationId: Int
    let senderId: Int
    let senderNetid: String
    let senderName: String
    let content: String
    let createdAt: Date
}

struct Stats: Codable {
    let totalMembers: Int
    let totalGames: Int
    let totalTournaments: Int
    let totalTeams: Int
}
