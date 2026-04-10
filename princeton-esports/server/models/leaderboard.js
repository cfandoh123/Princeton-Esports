const { query } = require('../config/database');

const LeaderboardModel = {
  async getByGame(gameSlug, { season, limit = 20 } = {}) {
    let sql = `
      SELECT le.*, u.netid, u.display_name, u.avatar_url, g.name as game_name
      FROM leaderboard_entries le
      JOIN users u ON le.user_id = u.id
      JOIN games g ON le.game_id = g.id
      WHERE g.slug = $1
    `;
    const params = [gameSlug];
    let idx = 2;

    if (season) {
      sql += ` AND le.season = $${idx++}`;
      params.push(season);
    } else {
      sql += ' AND le.season IS NULL';
    }

    sql += ` ORDER BY le.score DESC LIMIT $${idx}`;
    params.push(limit);

    const result = await query(sql, params);
    return result.rows;
  },

  async getUserPosition(gameSlug, userId, season) {
    let seasonFilter = season ? `AND le.season = '${season}'` : 'AND le.season IS NULL';
    const result = await query(`
      WITH ranked AS (
        SELECT le.user_id, ROW_NUMBER() OVER (ORDER BY le.score DESC) as position
        FROM leaderboard_entries le
        JOIN games g ON le.game_id = g.id
        WHERE g.slug = $1 ${seasonFilter}
      )
      SELECT position FROM ranked WHERE user_id = $2
    `, [gameSlug, userId]);
    return result.rows[0]?.position || null;
  },

  async upsert(gameId, userId, { score, wins, losses, season }) {
    const result = await query(
      `INSERT INTO leaderboard_entries (game_id, user_id, score, wins, losses, season, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
       ON CONFLICT (game_id, user_id, season) DO UPDATE SET
         score = COALESCE($3, leaderboard_entries.score),
         wins = COALESCE($4, leaderboard_entries.wins),
         losses = COALESCE($5, leaderboard_entries.losses),
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [gameId, userId, score, wins || 0, losses || 0, season || null]
    );
    return result.rows[0];
  }
};

module.exports = LeaderboardModel;
