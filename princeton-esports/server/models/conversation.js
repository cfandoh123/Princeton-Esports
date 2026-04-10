const { query, getClient } = require('../config/database');

const ConversationModel = {
  async getForUser(userId) {
    const result = await query(`
      SELECT c.*,
        (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message_at,
        (SELECT COUNT(*) FROM messages m
         WHERE m.conversation_id = c.id
           AND m.created_at > COALESCE(cm.last_read_at, '1970-01-01')
           AND m.sender_id != $1
        )::int as unread_count
      FROM conversations c
      JOIN conversation_members cm ON c.id = cm.conversation_id AND cm.user_id = $1
      ORDER BY last_message_at DESC NULLS LAST
    `, [userId]);
    return result.rows;
  },

  async findOrCreateDirect(userId, targetUserId) {
    // Check for existing direct conversation between these two users
    const existing = await query(`
      SELECT c.id FROM conversations c
      JOIN conversation_members cm1 ON c.id = cm1.conversation_id AND cm1.user_id = $1
      JOIN conversation_members cm2 ON c.id = cm2.conversation_id AND cm2.user_id = $2
      WHERE c.type = 'direct'
    `, [userId, targetUserId]);

    if (existing.rows.length > 0) {
      return existing.rows[0].id;
    }

    const client = await getClient();
    try {
      await client.query('BEGIN');
      const conv = await client.query(
        `INSERT INTO conversations (type, created_by) VALUES ('direct', $1) RETURNING id`,
        [userId]
      );
      const convId = conv.rows[0].id;
      await client.query(
        `INSERT INTO conversation_members (conversation_id, user_id, role) VALUES ($1, $2, 'owner'), ($1, $3, 'member')`,
        [convId, userId, targetUserId]
      );
      await client.query('COMMIT');
      return convId;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async createGroup(userId, { name, memberIds, gameId }) {
    const client = await getClient();
    try {
      await client.query('BEGIN');
      const conv = await client.query(
        `INSERT INTO conversations (type, name, game_id, created_by) VALUES ('group', $1, $2, $3) RETURNING id`,
        [name, gameId || null, userId]
      );
      const convId = conv.rows[0].id;

      // Add creator as owner
      await client.query(
        `INSERT INTO conversation_members (conversation_id, user_id, role) VALUES ($1, $2, 'owner')`,
        [convId, userId]
      );
      // Add members
      for (const memberId of memberIds) {
        if (memberId !== userId) {
          await client.query(
            `INSERT INTO conversation_members (conversation_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [convId, memberId]
          );
        }
      }
      await client.query('COMMIT');
      return convId;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async getMessages(conversationId, { before, limit = 50 } = {}) {
    let sql = `
      SELECT m.*, u.netid as sender_netid, u.display_name as sender_name, u.avatar_url as sender_avatar
      FROM messages m
      LEFT JOIN users u ON m.sender_id = u.id
      WHERE m.conversation_id = $1 AND m.is_deleted = FALSE
    `;
    const params = [conversationId];
    let idx = 2;

    if (before) {
      sql += ` AND m.id < $${idx++}`;
      params.push(before);
    }

    sql += ` ORDER BY m.created_at DESC LIMIT $${idx}`;
    params.push(limit);

    const result = await query(sql, params);
    return result.rows.reverse(); // Return oldest-first
  },

  async sendMessage(conversationId, senderId, content, messageType = 'text') {
    const result = await query(
      `INSERT INTO messages (conversation_id, sender_id, content, message_type)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [conversationId, senderId, content, messageType]
    );
    // Update conversation timestamp
    await query('UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = $1', [conversationId]);
    return result.rows[0];
  },

  async markRead(conversationId, userId) {
    await query(
      `UPDATE conversation_members SET last_read_at = CURRENT_TIMESTAMP
       WHERE conversation_id = $1 AND user_id = $2`,
      [conversationId, userId]
    );
  },

  async isMember(conversationId, userId) {
    const result = await query(
      'SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2',
      [conversationId, userId]
    );
    return result.rows.length > 0;
  },

  async getMembers(conversationId) {
    const result = await query(
      `SELECT u.id, u.netid, u.display_name, u.avatar_url, u.status, cm.role
       FROM conversation_members cm
       JOIN users u ON cm.user_id = u.id
       WHERE cm.conversation_id = $1
       ORDER BY cm.role DESC, u.display_name`,
      [conversationId]
    );
    return result.rows;
  },

  async addMember(conversationId, userId) {
    await query(
      `INSERT INTO conversation_members (conversation_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [conversationId, userId]
    );
  },

  async removeMember(conversationId, userId) {
    await query(
      'DELETE FROM conversation_members WHERE conversation_id = $1 AND user_id = $2',
      [conversationId, userId]
    );
  }
};

module.exports = ConversationModel;
