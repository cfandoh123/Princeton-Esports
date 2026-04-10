const { pool } = require('../../config/database');

const MIGRATIONS = [
  {
    version: 1,
    description: 'Core tables: users, user_sessions',
    up: async (client) => {
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          netid VARCHAR(50) UNIQUE NOT NULL,
          display_name VARCHAR(50),
          bio TEXT,
          avatar_url TEXT,
          status VARCHAR(10) DEFAULT 'offline' CHECK (status IN ('online', 'busy', 'offline')),
          last_seen_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('member', 'moderator', 'admin')),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS user_sessions (
          "sid" VARCHAR NOT NULL COLLATE "default",
          "sess" JSON NOT NULL,
          "expire" TIMESTAMP(6) NOT NULL,
          CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("sid") NOT DEFERRABLE INITIALLY IMMEDIATE
        );

        CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
        CREATE INDEX IF NOT EXISTS idx_users_netid ON users(netid);
      `);
    }
  },
  {
    version: 2,
    description: 'Gaming platforms',
    up: async (client) => {
      await client.query(`
        CREATE TABLE IF NOT EXISTS gaming_platforms (
          id SERIAL PRIMARY KEY,
          name VARCHAR(50) UNIQUE NOT NULL,
          icon_key VARCHAR(50) UNIQUE NOT NULL,
          display_order INT DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS user_platforms (
          user_id INT REFERENCES users(id) ON DELETE CASCADE,
          platform_id INT REFERENCES gaming_platforms(id) ON DELETE CASCADE,
          gamertag VARCHAR(100),
          PRIMARY KEY (user_id, platform_id)
        );
      `);

      // Seed platforms
      await client.query(`
        INSERT INTO gaming_platforms (name, icon_key, display_order) VALUES
          ('Xbox', 'xbox', 1),
          ('PlayStation', 'playstation', 2),
          ('Nintendo Switch', 'switch', 3),
          ('PC', 'pc', 4),
          ('Mobile', 'mobile', 5),
          ('Steam', 'steam', 6)
        ON CONFLICT (name) DO NOTHING;
      `);
    }
  },
  {
    version: 3,
    description: 'Games catalog',
    up: async (client) => {
      await client.query(`
        CREATE TABLE IF NOT EXISTS games (
          id SERIAL PRIMARY KEY,
          name VARCHAR(100) UNIQUE NOT NULL,
          slug VARCHAR(100) UNIQUE NOT NULL,
          category VARCHAR(50) NOT NULL,
          cover_image_url TEXT,
          max_team_size INT,
          has_ranked BOOLEAN DEFAULT FALSE,
          rank_system JSONB,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_games_slug ON games(slug);
        CREATE INDEX IF NOT EXISTS idx_games_category ON games(category);
      `);

      // Seed popular games
      await client.query(`
        INSERT INTO games (name, slug, category, max_team_size, has_ranked, rank_system) VALUES
          ('Valorant', 'valorant', 'FPS', 5, TRUE, '{"tiers":["Iron","Bronze","Silver","Gold","Platinum","Diamond","Ascendant","Immortal","Radiant"]}'),
          ('League of Legends', 'league-of-legends', 'MOBA', 5, TRUE, '{"tiers":["Iron","Bronze","Silver","Gold","Platinum","Emerald","Diamond","Master","Grandmaster","Challenger"]}'),
          ('Counter-Strike 2', 'cs2', 'FPS', 5, TRUE, '{"tiers":["Silver","Gold Nova","Master Guardian","Legendary Eagle","Supreme","Global Elite"]}'),
          ('Rocket League', 'rocket-league', 'Sports', 3, TRUE, '{"tiers":["Bronze","Silver","Gold","Platinum","Diamond","Champion","Grand Champion","Supersonic Legend"]}'),
          ('Super Smash Bros. Ultimate', 'smash-ultimate', 'Fighting', 1, TRUE, '{"tiers":["Online GSP"]}'),
          ('FIFA 25', 'fifa-25', 'Sports', 11, TRUE, '{"tiers":["Division 10","Division 9","Division 8","Division 7","Division 6","Division 5","Division 4","Division 3","Division 2","Division 1","Elite"]}'),
          ('Overwatch 2', 'overwatch-2', 'FPS', 5, TRUE, '{"tiers":["Bronze","Silver","Gold","Platinum","Diamond","Master","Grandmaster","Champion"]}'),
          ('Apex Legends', 'apex-legends', 'Battle Royale', 3, TRUE, '{"tiers":["Rookie","Bronze","Silver","Gold","Platinum","Diamond","Master","Predator"]}'),
          ('Fortnite', 'fortnite', 'Battle Royale', 4, TRUE, '{"tiers":["Open","Contender","Champion","Unreal"]}'),
          ('Call of Duty: Warzone', 'warzone', 'Battle Royale', 4, TRUE, '{"tiers":["Bronze","Silver","Gold","Platinum","Diamond","Crimson","Iridescent","Top 250"]}'),
          ('Minecraft', 'minecraft', 'Sandbox', NULL, FALSE, NULL),
          ('Mario Kart 8 Deluxe', 'mario-kart-8', 'Racing', 1, TRUE, '{"tiers":["Online VR"]}'),
          ('Street Fighter 6', 'street-fighter-6', 'Fighting', 1, TRUE, '{"tiers":["Rookie","Iron","Bronze","Silver","Gold","Platinum","Diamond","Master","Legend"]}'),
          ('Tekken 8', 'tekken-8', 'Fighting', 1, TRUE, '{"tiers":["Beginner","1st Dan","Warrior","Vanquisher","Ruler","Tekken King","Tekken God"]}'),
          ('NBA 2K25', 'nba-2k25', 'Sports', 5, TRUE, '{"tiers":["Rookie","Semi-Pro","Pro","All-Star","Superstar","Legend"]}'),
          ('Madden NFL 25', 'madden-25', 'Sports', 1, TRUE, '{"tiers":["Rookie","Veteran","All-Pro","All-Madden","Legend"]}'),
          ('Dota 2', 'dota-2', 'MOBA', 5, TRUE, '{"tiers":["Herald","Guardian","Crusader","Archon","Legend","Ancient","Divine","Immortal"]}'),
          ('Chess.com', 'chess', 'Strategy', 1, TRUE, '{"tiers":["Beginner (<400)","Intermediate (400-800)","Advanced (800-1200)","Expert (1200-1600)","Master (1600-2000)","Grandmaster (2000+)"]}')
        ON CONFLICT (name) DO NOTHING;
      `);
    }
  },
  {
    version: 4,
    description: 'User game profiles and rankings',
    up: async (client) => {
      await client.query(`
        CREATE TABLE IF NOT EXISTS user_games (
          id SERIAL PRIMARY KEY,
          user_id INT REFERENCES users(id) ON DELETE CASCADE,
          game_id INT REFERENCES games(id) ON DELETE CASCADE,
          in_game_name VARCHAR(100),
          current_rank VARCHAR(50),
          rank_score INT DEFAULT 0,
          peak_rank VARCHAR(50),
          hours_played INT,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(user_id, game_id)
        );

        CREATE INDEX IF NOT EXISTS idx_user_games_user ON user_games(user_id);
        CREATE INDEX IF NOT EXISTS idx_user_games_game_rank ON user_games(game_id, rank_score DESC);
      `);
    }
  },
  {
    version: 5,
    description: 'Weekly availability heat map',
    up: async (client) => {
      await client.query(`
        CREATE TABLE IF NOT EXISTS user_availability (
          user_id INT REFERENCES users(id) ON DELETE CASCADE,
          day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
          slot_index SMALLINT NOT NULL CHECK (slot_index BETWEEN 0 AND 47),
          PRIMARY KEY (user_id, day_of_week, slot_index)
        );

        CREATE INDEX IF NOT EXISTS idx_availability_day_slot ON user_availability(day_of_week, slot_index);
      `);
    }
  },
  {
    version: 6,
    description: 'Leaderboard entries',
    up: async (client) => {
      await client.query(`
        CREATE TABLE IF NOT EXISTS leaderboard_entries (
          id SERIAL PRIMARY KEY,
          game_id INT REFERENCES games(id) ON DELETE CASCADE,
          user_id INT REFERENCES users(id) ON DELETE CASCADE,
          score INT NOT NULL DEFAULT 0,
          wins INT DEFAULT 0,
          losses INT DEFAULT 0,
          season VARCHAR(20),
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(game_id, user_id, season)
        );

        CREATE INDEX IF NOT EXISTS idx_leaderboard_game_score ON leaderboard_entries(game_id, score DESC);
        CREATE INDEX IF NOT EXISTS idx_leaderboard_season ON leaderboard_entries(season);
      `);
    }
  },
  {
    version: 7,
    description: 'Chat system: conversations, members, messages',
    up: async (client) => {
      await client.query(`
        CREATE TABLE IF NOT EXISTS conversations (
          id SERIAL PRIMARY KEY,
          type VARCHAR(10) NOT NULL CHECK (type IN ('direct', 'group')),
          name VARCHAR(100),
          game_id INT REFERENCES games(id) ON DELETE SET NULL,
          created_by INT REFERENCES users(id) ON DELETE SET NULL,
          avatar_url TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS conversation_members (
          conversation_id INT REFERENCES conversations(id) ON DELETE CASCADE,
          user_id INT REFERENCES users(id) ON DELETE CASCADE,
          role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('member', 'admin', 'owner')),
          joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          last_read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          is_muted BOOLEAN DEFAULT FALSE,
          PRIMARY KEY (conversation_id, user_id)
        );

        CREATE TABLE IF NOT EXISTS messages (
          id SERIAL PRIMARY KEY,
          conversation_id INT REFERENCES conversations(id) ON DELETE CASCADE,
          sender_id INT REFERENCES users(id) ON DELETE SET NULL,
          content TEXT NOT NULL,
          message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'system')),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          edited_at TIMESTAMP,
          is_deleted BOOLEAN DEFAULT FALSE
        );

        CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_conversation_members_user ON conversation_members(user_id);
      `);
    }
  },
  {
    version: 8,
    description: 'Teams',
    up: async (client) => {
      await client.query(`
        CREATE TABLE IF NOT EXISTS teams (
          id SERIAL PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          tag VARCHAR(10),
          game_id INT REFERENCES games(id) ON DELETE SET NULL,
          captain_id INT REFERENCES users(id) ON DELETE SET NULL,
          avatar_url TEXT,
          description TEXT,
          conversation_id INT REFERENCES conversations(id) ON DELETE SET NULL,
          max_members INT DEFAULT 5,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS team_members (
          team_id INT REFERENCES teams(id) ON DELETE CASCADE,
          user_id INT REFERENCES users(id) ON DELETE CASCADE,
          role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('member', 'captain', 'co-captain')),
          joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (team_id, user_id)
        );

        CREATE INDEX IF NOT EXISTS idx_teams_game ON teams(game_id);
        CREATE INDEX IF NOT EXISTS idx_team_members_user ON team_members(user_id);
      `);
    }
  },
  {
    version: 9,
    description: 'Tournaments: tournaments, participants, matches',
    up: async (client) => {
      await client.query(`
        CREATE TABLE IF NOT EXISTS tournaments (
          id SERIAL PRIMARY KEY,
          name VARCHAR(200) NOT NULL,
          game_id INT REFERENCES games(id) ON DELETE CASCADE,
          format VARCHAR(30) NOT NULL CHECK (format IN ('single_elimination', 'double_elimination', 'round_robin', 'swiss')),
          status VARCHAR(20) DEFAULT 'registration' CHECK (status IN ('draft', 'registration', 'in_progress', 'completed', 'cancelled')),
          max_participants INT,
          team_size INT DEFAULT 1,
          registration_deadline TIMESTAMP,
          start_date TIMESTAMP,
          end_date TIMESTAMP,
          rules TEXT,
          prize_description TEXT,
          created_by INT REFERENCES users(id) ON DELETE SET NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS tournament_participants (
          id SERIAL PRIMARY KEY,
          tournament_id INT REFERENCES tournaments(id) ON DELETE CASCADE,
          user_id INT REFERENCES users(id) ON DELETE SET NULL,
          team_id INT REFERENCES teams(id) ON DELETE SET NULL,
          seed INT,
          registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          CHECK (user_id IS NOT NULL OR team_id IS NOT NULL)
        );

        CREATE TABLE IF NOT EXISTS tournament_matches (
          id SERIAL PRIMARY KEY,
          tournament_id INT REFERENCES tournaments(id) ON DELETE CASCADE,
          round INT NOT NULL,
          match_number INT NOT NULL,
          participant_a_id INT REFERENCES tournament_participants(id) ON DELETE SET NULL,
          participant_b_id INT REFERENCES tournament_participants(id) ON DELETE SET NULL,
          winner_id INT REFERENCES tournament_participants(id) ON DELETE SET NULL,
          score_a INT,
          score_b INT,
          status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'scheduled', 'in_progress', 'completed', 'bye')),
          scheduled_at TIMESTAMP,
          completed_at TIMESTAMP,
          next_match_id INT REFERENCES tournament_matches(id) ON DELETE SET NULL
        );

        CREATE INDEX IF NOT EXISTS idx_tournament_matches ON tournament_matches(tournament_id, round);
        CREATE INDEX IF NOT EXISTS idx_tournament_participants ON tournament_participants(tournament_id);
      `);
    }
  },
  {
    version: 10,
    description: 'Clips and voting',
    up: async (client) => {
      await client.query(`
        CREATE TABLE IF NOT EXISTS clips (
          id SERIAL PRIMARY KEY,
          user_id INT REFERENCES users(id) ON DELETE CASCADE,
          game_id INT REFERENCES games(id) ON DELETE SET NULL,
          title VARCHAR(200) NOT NULL,
          description TEXT,
          video_url TEXT NOT NULL,
          thumbnail_url TEXT,
          duration_seconds INT,
          status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'featured')),
          week_of DATE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS clip_votes (
          user_id INT REFERENCES users(id) ON DELETE CASCADE,
          clip_id INT REFERENCES clips(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (user_id, clip_id)
        );

        CREATE INDEX IF NOT EXISTS idx_clips_week ON clips(week_of, status);
        CREATE INDEX IF NOT EXISTS idx_clips_user ON clips(user_id);
      `);
    }
  }
];

const createMigrationsTable = async (client) => {
  await client.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      version INTEGER PRIMARY KEY,
      description TEXT NOT NULL,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

const getCurrentVersion = async (client) => {
  const result = await client.query('SELECT MAX(version) as version FROM migrations');
  return result.rows[0].version || 0;
};

const runMigrations = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await createMigrationsTable(client);

    const currentVersion = await getCurrentVersion(client);
    const pendingMigrations = MIGRATIONS.filter(m => m.version > currentVersion);

    if (pendingMigrations.length === 0) {
      console.log('Database is up to date');
      await client.query('COMMIT');
      return;
    }

    for (const migration of pendingMigrations) {
      console.log(`Running migration ${migration.version}: ${migration.description}`);
      await migration.up(client);
      await client.query(
        'INSERT INTO migrations (version, description) VALUES ($1, $2)',
        [migration.version, migration.description]
      );
    }

    await client.query('COMMIT');
    console.log('All migrations completed successfully');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', err);
    throw err;
  } finally {
    client.release();
  }
};

const logDatabaseState = async () => {
  const client = await pool.connect();
  try {
    const migrationsExist = await client.query(`
      SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'migrations');
    `);
    if (!migrationsExist.rows[0].exists) {
      console.log('Migrations table does not exist');
      return;
    }
    const version = await getCurrentVersion(client);
    console.log(`Current database version: ${version}`);
  } catch (err) {
    console.error('Error checking database state:', err);
  } finally {
    client.release();
  }
};

module.exports = { runMigrations, logDatabaseState };
