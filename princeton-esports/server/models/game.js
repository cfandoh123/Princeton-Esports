const { query } = require('../config/database');

const GameModel = {
  async findAll(category) {
    let sql = 'SELECT * FROM games';
    const params = [];
    if (category) {
      sql += ' WHERE category = $1';
      params.push(category);
    }
    sql += ' ORDER BY name ASC';
    const result = await query(sql, params);
    return result.rows;
  },

  async findBySlug(slug) {
    const result = await query('SELECT * FROM games WHERE slug = $1', [slug]);
    return result.rows[0] || null;
  },

  async findById(id) {
    const result = await query('SELECT * FROM games WHERE id = $1', [id]);
    return result.rows[0] || null;
  },

  async create({ name, slug, category, cover_image_url, max_team_size, has_ranked, rank_system }) {
    const result = await query(
      `INSERT INTO games (name, slug, category, cover_image_url, max_team_size, has_ranked, rank_system)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [name, slug, category, cover_image_url, max_team_size, has_ranked, rank_system ? JSON.stringify(rank_system) : null]
    );
    return result.rows[0];
  },

  async update(id, { name, slug, category, cover_image_url, max_team_size, has_ranked, rank_system }) {
    const result = await query(
      `UPDATE games SET
        name = COALESCE($1, name),
        slug = COALESCE($2, slug),
        category = COALESCE($3, category),
        cover_image_url = COALESCE($4, cover_image_url),
        max_team_size = COALESCE($5, max_team_size),
        has_ranked = COALESCE($6, has_ranked),
        rank_system = COALESCE($7, rank_system)
       WHERE id = $8 RETURNING *`,
      [name, slug, category, cover_image_url, max_team_size, has_ranked, rank_system ? JSON.stringify(rank_system) : null, id]
    );
    return result.rows[0];
  },

  async getCategories() {
    const result = await query('SELECT DISTINCT category FROM games ORDER BY category');
    return result.rows.map(r => r.category);
  }
};

module.exports = GameModel;
