const { query, getClient } = require('../config/database');

const UserModel = {
  async findOrCreate(netid) {
    const existing = await query('SELECT * FROM users WHERE netid = $1', [netid]);
    if (existing.rows.length > 0) {
      await query('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE netid = $1', [netid]);
      return existing.rows[0];
    }
    const result = await query(
      'INSERT INTO users (netid, display_name) VALUES ($1, $2) RETURNING *',
      [netid, netid]
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0] || null;
  },

  async findByNetid(netid) {
    const result = await query('SELECT * FROM users WHERE netid = $1', [netid]);
    return result.rows[0] || null;
  },

  async updateProfile(userId, { display_name, bio, status }) {
    const fields = [];
    const values = [];
    let idx = 1;

    if (display_name !== undefined) { fields.push(`display_name = $${idx++}`); values.push(display_name); }
    if (bio !== undefined) { fields.push(`bio = $${idx++}`); values.push(bio); }
    if (status !== undefined) { fields.push(`status = $${idx++}`); values.push(status); }

    if (fields.length === 0) return null;
    values.push(userId);

    const result = await query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    return result.rows[0];
  },

  async updateAvatar(userId, avatarUrl) {
    const result = await query(
      'UPDATE users SET avatar_url = $1 WHERE id = $2 RETURNING *',
      [avatarUrl, userId]
    );
    return result.rows[0];
  },

  async updateStatus(userId, status) {
    const result = await query(
      'UPDATE users SET status = $1, last_seen_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status, userId]
    );
    return result.rows[0];
  },

  async setOffline(userId) {
    await query(
      'UPDATE users SET status = $1, last_seen_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['offline', userId]
    );
  },

  async getOnlineUsers() {
    const result = await query(
      `SELECT id, netid, display_name, avatar_url, status
       FROM users WHERE status != 'offline'
       ORDER BY last_seen_at DESC`
    );
    return result.rows;
  },

  // --- Platforms ---
  async getPlatforms(userId) {
    const result = await query(
      `SELECT up.gamertag, gp.id as platform_id, gp.name, gp.icon_key
       FROM user_platforms up
       JOIN gaming_platforms gp ON up.platform_id = gp.id
       WHERE up.user_id = $1
       ORDER BY gp.display_order`,
      [userId]
    );
    return result.rows;
  },

  async updatePlatforms(userId, platforms) {
    const client = await getClient();
    try {
      await client.query('BEGIN');
      await client.query('DELETE FROM user_platforms WHERE user_id = $1', [userId]);
      for (const p of platforms) {
        await client.query(
          'INSERT INTO user_platforms (user_id, platform_id, gamertag) VALUES ($1, $2, $3)',
          [userId, p.platform_id, p.gamertag || null]
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  // --- Games ---
  async getGames(userId) {
    const result = await query(
      `SELECT ug.*, g.name as game_name, g.slug, g.category, g.cover_image_url, g.rank_system
       FROM user_games ug
       JOIN games g ON ug.game_id = g.id
       WHERE ug.user_id = $1
       ORDER BY ug.updated_at DESC`,
      [userId]
    );
    return result.rows;
  },

  async updateGame(userId, gameId, { in_game_name, current_rank, rank_score, peak_rank, hours_played }) {
    const result = await query(
      `INSERT INTO user_games (user_id, game_id, in_game_name, current_rank, rank_score, peak_rank, hours_played, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id, game_id) DO UPDATE SET
         in_game_name = COALESCE($3, user_games.in_game_name),
         current_rank = COALESCE($4, user_games.current_rank),
         rank_score = COALESCE($5, user_games.rank_score),
         peak_rank = COALESCE($6, user_games.peak_rank),
         hours_played = COALESCE($7, user_games.hours_played),
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [userId, gameId, in_game_name, current_rank, rank_score || 0, peak_rank, hours_played]
    );
    return result.rows[0];
  },

  async removeGame(userId, gameId) {
    await query('DELETE FROM user_games WHERE user_id = $1 AND game_id = $2', [userId, gameId]);
  },

  // --- Availability ---
  async getAvailability(userId) {
    const result = await query(
      'SELECT day_of_week, slot_index FROM user_availability WHERE user_id = $1 ORDER BY day_of_week, slot_index',
      [userId]
    );
    return result.rows;
  },

  async updateAvailability(userId, slots) {
    const client = await getClient();
    try {
      await client.query('BEGIN');
      await client.query('DELETE FROM user_availability WHERE user_id = $1', [userId]);
      for (const s of slots) {
        await client.query(
          'INSERT INTO user_availability (user_id, day_of_week, slot_index) VALUES ($1, $2, $3)',
          [userId, s.day_of_week, s.slot_index]
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  // --- Search ---
  async search({ q, game, platform, available_now, limit = 20 }) {
    let sql = `
      SELECT DISTINCT u.id, u.netid, u.display_name, u.avatar_url, u.status
      FROM users u
    `;
    const joins = [];
    const conditions = [];
    const params = [];
    let idx = 1;

    if (game) {
      joins.push('JOIN user_games ug ON u.id = ug.user_id JOIN games g ON ug.game_id = g.id');
      conditions.push(`g.slug = $${idx++}`);
      params.push(game);
    }

    if (platform) {
      joins.push('JOIN user_platforms up ON u.id = up.user_id JOIN gaming_platforms gp ON up.platform_id = gp.id');
      conditions.push(`gp.icon_key = $${idx++}`);
      params.push(platform);
    }

    if (available_now === 'true') {
      joins.push('JOIN user_availability ua ON u.id = ua.user_id');
      conditions.push(`ua.day_of_week = EXTRACT(DOW FROM NOW() AT TIME ZONE 'America/New_York')`);
      conditions.push(`ua.slot_index = (EXTRACT(HOUR FROM NOW() AT TIME ZONE 'America/New_York') * 2 + CASE WHEN EXTRACT(MINUTE FROM NOW() AT TIME ZONE 'America/New_York') >= 30 THEN 1 ELSE 0 END)`);
    }

    if (q) {
      conditions.push(`(u.netid ILIKE $${idx} OR u.display_name ILIKE $${idx})`);
      params.push(`%${q}%`);
      idx++;
    }

    sql += joins.join(' ') + (conditions.length > 0 ? ' WHERE ' + conditions.join(' AND ') : '');
    sql += ` ORDER BY u.status != 'offline' DESC, u.display_name ASC LIMIT $${idx}`;
    params.push(limit);

    const result = await query(sql, params);
    return result.rows;
  },

  // --- Stats ---
  async getPlatformStats() {
    const result = await query(`
      SELECT
        (SELECT COUNT(*) FROM users) AS total_members,
        (SELECT COUNT(*) FROM games) AS total_games,
        (SELECT COUNT(*) FROM tournaments WHERE status != 'cancelled') AS total_tournaments,
        (SELECT COUNT(*) FROM teams) AS total_teams
    `);
    return result.rows[0];
  }
};

module.exports = UserModel;
