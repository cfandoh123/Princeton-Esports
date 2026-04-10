import Foundation

// In-memory mock database. Mirrors client/src/mock/db.js exactly.
// Singleton so every store sees the same mutable state.
final class MockDB {
    static let shared = MockDB()

    var meUserId: Int = 1
    var users: [User]
    var games: [Game]
    var platforms: [Platform]
    var leaderboards: [String: [LeaderboardEntry]]
    var tournaments: [Tournament]
    var conversations: [Conversation]
    var messages: [Message]

    private var nextConversationId = 10
    private var nextMessageId = 1000

    private init() {
        self.platforms = [
            Platform(id: 1, name: "PC",     iconKey: "pc"),
            Platform(id: 2, name: "PS5",    iconKey: "playstation"),
            Platform(id: 3, name: "Xbox",   iconKey: "xbox"),
            Platform(id: 4, name: "Switch", iconKey: "switch"),
            Platform(id: 5, name: "Mobile", iconKey: "mobile"),
        ]

        self.games = [
            Game(id: 1, slug: "valorant",                 name: "VALORANT",          category: "FPS",      coverUrl: nil, description: "Tactical 5v5 shooter."),
            Game(id: 2, slug: "overwatch-2",              name: "Overwatch 2",       category: "FPS",      coverUrl: nil, description: "Team-based hero shooter."),
            Game(id: 3, slug: "super-smash-bros-ultimate", name: "Smash Ultimate",   category: "Fighting", coverUrl: nil, description: "Competitive platform fighter."),
            Game(id: 4, slug: "league-of-legends",        name: "League of Legends", category: "MOBA",     coverUrl: nil, description: "5v5 lane-based strategy."),
        ]

        self.users = [
            User(
                id: 1, netid: "ca1234", displayName: "Calvin A.", avatarUrl: nil,
                bio: "FPS + strategy. Always down for a scrim.",
                classYear: 2027,
                platforms: [
                    UserPlatform(platformId: 1, name: "PC", iconKey: "pc", gamertag: "")
                ],
                games: [
                    UserGame(gameId: 1, currentRank: "Diamond", role: "Duelist", inGameName: "calvin",   gameName: "VALORANT",    gameSlug: "valorant"),
                    UserGame(gameId: 2, currentRank: "Gold",    role: "Support", inGameName: "calvinOW", gameName: "Overwatch 2", gameSlug: "overwatch-2"),
                ],
                availability: ["2-18","2-19","2-20","4-18","4-19","5-20","5-21","6-14","6-15","6-16"],
                status: .online
            ),
            User(
                id: 2, netid: "ab5678", displayName: "Avery B.", avatarUrl: nil,
                bio: "Casual co-op enjoyer. Looking for weekend squads.",
                classYear: 2026,
                platforms: [
                    UserPlatform(platformId: 1, name: "PC",     iconKey: "pc",     gamertag: ""),
                    UserPlatform(platformId: 4, name: "Switch", iconKey: "switch", gamertag: ""),
                ],
                games: [
                    UserGame(gameId: 3, currentRank: "Platinum", role: "IGL", inGameName: "avery", gameName: "Smash Ultimate", gameSlug: "super-smash-bros-ultimate")
                ],
                availability: ["5-22","5-23","6-20","6-21","6-22"],
                status: .busy
            ),
            User(
                id: 3, netid: "js9012", displayName: "Jordan S.", avatarUrl: nil,
                bio: "Tournament grinder. Analytics, VOD reviews, the works.",
                classYear: 2025,
                platforms: [
                    UserPlatform(platformId: 1, name: "PC",  iconKey: "pc",          gamertag: ""),
                    UserPlatform(platformId: 2, name: "PS5", iconKey: "playstation", gamertag: ""),
                ],
                games: [
                    UserGame(gameId: 1, currentRank: "Immortal", role: "Flex", inGameName: "jordan", gameName: "VALORANT", gameSlug: "valorant")
                ],
                availability: ["1-18","1-19","3-20","3-21","4-20","4-21"],
                status: .online
            ),
        ]

        self.leaderboards = [
            "valorant": [
                LeaderboardEntry(id: 101, userId: 3, netid: "js9012", displayName: "Jordan S.", score: 2440, rank: 1),
                LeaderboardEntry(id: 102, userId: 1, netid: "ca1234", displayName: "Calvin A.", score: 1980, rank: 2),
            ],
            "overwatch-2": [
                LeaderboardEntry(id: 201, userId: 1, netid: "ca1234", displayName: "Calvin A.", score: 1620, rank: 1)
            ],
            "super-smash-bros-ultimate": [
                LeaderboardEntry(id: 301, userId: 2, netid: "ab5678", displayName: "Avery B.", score: 1750, rank: 1)
            ],
            "league-of-legends": []
        ]

        self.tournaments = [
            Tournament(id: 1, title: "Campus Showdown", gameSlug: "valorant",
                       startsAt: ISO8601DateFormatter().date(from: "2026-04-20T23:00:00Z") ?? Date(),
                       status: "Open"),
            Tournament(id: 2, title: "Weekend Bracket", gameSlug: "super-smash-bros-ultimate",
                       startsAt: ISO8601DateFormatter().date(from: "2026-04-13T20:00:00Z") ?? Date(),
                       status: "Registration"),
        ]

        self.conversations = [
            Conversation(id: 1, name: "Scrim planning", participantIds: [1, 3], unreadCountByUser: [1: 0, 3: 1], lastMessage: "Down to run a few tonight? 9pm?"),
            Conversation(id: 2, name: nil,              participantIds: [1, 2], unreadCountByUser: [1: 0, 2: 0], lastMessage: "Want to queue some co-op this weekend?"),
        ]

        self.messages = [
            Message(id: 1, conversationId: 1, senderId: 3, senderNetid: "js9012", senderName: "Jordan S.",
                    content: "Down to run a few tonight? 9pm?", createdAt: Date().addingTimeInterval(-3600)),
            Message(id: 2, conversationId: 2, senderId: 2, senderNetid: "ab5678", senderName: "Avery B.",
                    content: "Want to queue some co-op this weekend?", createdAt: Date().addingTimeInterval(-7200)),
        ]
    }

    // MARK: - ID generators

    func nextConvId() -> Int {
        defer { nextConversationId += 1 }
        return nextConversationId
    }

    func nextMsgId() -> Int {
        defer { nextMessageId += 1 }
        return nextMessageId
    }
}
