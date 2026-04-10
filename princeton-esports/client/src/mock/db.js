// In-memory mock database for frontend-only mode.
// This is intentionally mutable and module-scoped so it behaves like a tiny backend.

const nowIso = () => new Date().toISOString();

const seedUsers = [
  {
    id: 1,
    netid: 'ca1234',
    display_name: 'Calvin A.',
    avatar_url: null,
    bio: 'FPS + strategy. Always down for a scrim.',
    class_year: 2027,
    platforms: [
      { platform_id: 1, name: 'PC', icon_key: 'pc', gamertag: '' }
    ],
    games: [
      { game_id: 1, current_rank: 'Diamond', role: 'Duelist', in_game_name: 'calvin' },
      { game_id: 2, current_rank: 'Gold', role: 'Support', in_game_name: 'calvinOW' }
    ],
    availability: []
  },
  {
    id: 2,
    netid: 'ab5678',
    display_name: 'Avery B.',
    avatar_url: null,
    bio: 'Casual co-op enjoyer. Looking for weekend squads.',
    class_year: 2026,
    platforms: [
      { platform_id: 1, name: 'PC', icon_key: 'pc', gamertag: '' },
      { platform_id: 4, name: 'Switch', icon_key: 'switch', gamertag: '' }
    ],
    games: [{ game_id: 3, current_rank: 'Platinum', role: 'IGL', in_game_name: 'avery' }],
    availability: []
  },
  {
    id: 3,
    netid: 'js9012',
    display_name: 'Jordan S.',
    avatar_url: null,
    bio: 'Tournament grinder. Analytics, VOD reviews, the works.',
    class_year: 2025,
    platforms: [
      { platform_id: 1, name: 'PC', icon_key: 'pc', gamertag: '' },
      { platform_id: 2, name: 'PS5', icon_key: 'playstation', gamertag: '' }
    ],
    games: [{ game_id: 1, current_rank: 'Immortal', role: 'Flex', in_game_name: 'jordan' }],
    availability: []
  }
];

const seedGames = [
  { id: 1, slug: 'valorant', name: 'VALORANT', category: 'FPS', cover_url: null, description: 'Tactical 5v5 shooter.' },
  { id: 2, slug: 'overwatch-2', name: 'Overwatch 2', category: 'FPS', cover_url: null, description: 'Team-based hero shooter.' },
  { id: 3, slug: 'super-smash-bros-ultimate', name: 'Smash Ultimate', category: 'Fighting', cover_url: null, description: 'Competitive platform fighter.' },
  { id: 4, slug: 'league-of-legends', name: 'League of Legends', category: 'MOBA', cover_url: null, description: '5v5 lane-based strategy.' }
];

const seedLeaderboards = {
  valorant: [
    { id: 101, user_id: 3, netid: 'js9012', display_name: 'Jordan S.', score: 2440, rank: 1 },
    { id: 102, user_id: 1, netid: 'ca1234', display_name: 'Calvin A.', score: 1980, rank: 2 }
  ],
  'overwatch-2': [
    { id: 201, user_id: 1, netid: 'ca1234', display_name: 'Calvin A.', score: 1620, rank: 1 }
  ],
  'super-smash-bros-ultimate': [
    { id: 301, user_id: 2, netid: 'ab5678', display_name: 'Avery B.', score: 1750, rank: 1 }
  ],
  'league-of-legends': []
};

const seedPlatforms = [
  { id: 1, name: 'PC', icon_key: 'pc' },
  { id: 2, name: 'PS5', icon_key: 'playstation' },
  { id: 3, name: 'Xbox', icon_key: 'xbox' },
  { id: 4, name: 'Switch', icon_key: 'switch' },
  { id: 5, name: 'Mobile', icon_key: 'mobile' }
];

const seedTournaments = [
  { id: 1, title: 'Campus Showdown', game_slug: 'valorant', starts_at: '2026-04-20T23:00:00.000Z', status: 'Open' },
  { id: 2, title: 'Weekend Bracket', game_slug: 'super-smash-bros-ultimate', starts_at: '2026-04-13T20:00:00.000Z', status: 'Registration' }
];

const seedConversations = [
  { id: 1, name: 'Scrim planning', participant_ids: [1, 3], unread_count_by_user: { 1: 0, 3: 1 } },
  { id: 2, name: null, participant_ids: [1, 2], unread_count_by_user: { 1: 0, 2: 0 } }
];

const seedMessages = [
  {
    id: 1,
    conversation_id: 1,
    sender_id: 3,
    sender_netid: 'js9012',
    sender_name: 'Jordan S.',
    content: 'Down to run a few tonight? 9pm?',
    created_at: nowIso()
  },
  {
    id: 2,
    conversation_id: 2,
    sender_id: 2,
    sender_netid: 'ab5678',
    sender_name: 'Avery B.',
    content: 'Want to queue some co-op this weekend?',
    created_at: nowIso()
  }
];

export const createMockDb = () => ({
  meUserId: 1,
  users: structuredClone(seedUsers),
  games: structuredClone(seedGames),
  leaderboards: structuredClone(seedLeaderboards),
  platforms: structuredClone(seedPlatforms),
  tournaments: structuredClone(seedTournaments),
  conversations: structuredClone(seedConversations),
  messages: structuredClone(seedMessages),
  nextIds: {
    conversation: 10,
    message: 1000
  }
});

let db = createMockDb();

export const getDb = () => db;

export const resetMockDb = () => {
  db = createMockDb();
  return db;
};

