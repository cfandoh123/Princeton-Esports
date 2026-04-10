import { getDb } from '../mock/db';

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const parseQuery = (path) => {
  const [pathname, queryString] = path.split('?');
  const params = new URLSearchParams(queryString || '');
  return { pathname, params };
};

const ok = (data) => ({ data });

const notFound = (message = 'Not found') => {
  const err = new Error(message);
  err.status = 404;
  throw err;
};

const badRequest = (message = 'Bad request') => {
  const err = new Error(message);
  err.status = 400;
  throw err;
};

const getMe = (db) => db.users.find(u => u.id === db.meUserId) || null;

const computeStats = (db) => ({
  total_members: db.users.length,
  total_games: db.games.length,
  total_tournaments: db.tournaments.length,
  total_teams: 6
});

const listGames = (db, category) => {
  const items = category ? db.games.filter(g => g.category === category) : db.games;
  return items;
};

const listGameCategories = (db) => {
  return Array.from(new Set(db.games.map(g => g.category))).sort();
};

const getGameBySlug = (db, slug) => db.games.find(g => g.slug === slug) || null;

const getUserByNetId = (db, netid) => db.users.find(u => u.netid === netid) || null;

const expandUser = (db, user) => {
  if (!user) return user;
  const games = (user.games || []).map(ug => {
    const game = db.games.find(g => g.id === ug.game_id);
    return {
      ...ug,
      game_name: ug.game_name || game?.name,
      game_slug: ug.game_slug || game?.slug
    };
  });
  return { ...user, games };
};

const api = {
  get: async (path) => {
    await sleep(150);
    const db = getDb();
    const { pathname, params } = parseQuery(path);

    // ---- Stats / meta ----
    if (pathname === '/stats') return ok(computeStats(db));
    if (pathname === '/platforms') return ok(db.platforms);

    // ---- Users ----
    if (pathname === '/users/me') {
      const me = getMe(db);
      if (!me) return notFound('No mock user');
      return ok(expandUser(db, me));
    }

    if (pathname === '/users/me/games') {
      const me = getMe(db);
      if (!me) return notFound('No mock user');
      const expanded = (me.games || []).map(ug => {
        const game = db.games.find(g => g.id === ug.game_id);
        return { ...ug, game_name: game?.name, game_slug: game?.slug };
      });
      return ok(expanded);
    }

    if (pathname === '/users/search') {
      const q = (params.get('q') || '').toLowerCase().trim();
      const gameSlug = params.get('game');
      const platform = params.get('platform');

      const results = db.users
        .filter(u => {
          if (!q) return true;
          return (u.netid || '').toLowerCase().includes(q) || (u.display_name || '').toLowerCase().includes(q);
        })
        .filter(u => {
          if (!platform) return true;
          return (u.platforms || []).includes(platform);
        })
        .filter(u => {
          if (!gameSlug) return true;
          const game = db.games.find(g => g.slug === gameSlug);
          if (!game) return false;
          return (u.games || []).some(ug => ug.game_id === game.id);
        })
        .map(u => ({ id: u.id, netid: u.netid, display_name: u.display_name, avatar_url: u.avatar_url, bio: u.bio }));

      return ok(results);
    }

    if (pathname.startsWith('/users/')) {
      const netid = pathname.replace('/users/', '');
      if (!netid) return notFound();
      const user = getUserByNetId(db, netid);
      if (!user) return notFound('User not found');
      return ok(expandUser(db, user));
    }

    // ---- Games ----
    if (pathname === '/games') {
      const category = params.get('category');
      return ok(listGames(db, category));
    }
    if (pathname === '/games/categories') return ok(listGameCategories(db));
    if (pathname.startsWith('/games/')) {
      const slug = pathname.replace('/games/', '');
      const game = getGameBySlug(db, slug);
      if (!game) return notFound('Game not found');
      return ok(game);
    }

    // ---- Leaderboards ----
    if (pathname.startsWith('/leaderboards/')) {
      const slug = pathname.replace('/leaderboards/', '');
      const limit = Number(params.get('limit') || '50');
      const entries = (db.leaderboards[slug] || []).slice(0, Number.isFinite(limit) ? limit : 50);
      return ok(entries);
    }

    // ---- Conversations ----
    if (pathname === '/conversations') {
      const me = getMe(db);
      if (!me) return notFound('No mock user');

      const convs = db.conversations
        .filter(c => c.participant_ids.includes(me.id))
        .map(c => {
          const lastMsg = [...db.messages].reverse().find(m => m.conversation_id === c.id);
          return {
            id: c.id,
            name: c.name,
            last_message: lastMsg?.content || null,
            unread_count: c.unread_count_by_user?.[me.id] || 0
          };
        })
        .sort((a, b) => (b.id - a.id));

      return ok(convs);
    }

    const convMessagesMatch = pathname.match(/^\/conversations\/(\d+)\/messages$/);
    if (convMessagesMatch) {
      const convId = Number(convMessagesMatch[1]);
      const limit = Number(params.get('limit') || '50');
      const items = db.messages
        .filter(m => m.conversation_id === convId)
        .slice(-limit);
      return ok(items);
    }

    return notFound(`Unknown GET ${path}`);
  },

  post: async (path, body) => {
    await sleep(150);
    const db = getDb();
    const { pathname } = parseQuery(path);

    if (pathname === '/conversations/direct') {
      const me = getMe(db);
      if (!me) return notFound('No mock user');
      const targetUserId = body?.targetUserId;
      if (!targetUserId) return badRequest('Missing targetUserId');

      const existing = db.conversations.find(c => {
        const ids = [...c.participant_ids].sort((a, b) => a - b);
        const want = [me.id, Number(targetUserId)].sort((a, b) => a - b);
        return ids.length === 2 && ids[0] === want[0] && ids[1] === want[1];
      });
      if (existing) return ok({ conversationId: existing.id });

      const conv = {
        id: db.nextIds.conversation++,
        name: null,
        participant_ids: [me.id, Number(targetUserId)],
        unread_count_by_user: { [me.id]: 0, [Number(targetUserId)]: 0 }
      };
      db.conversations.push(conv);
      return ok({ conversationId: conv.id });
    }

    if (pathname.startsWith('/conversations/') && pathname.endsWith('/messages')) {
      const convId = Number(pathname.split('/')[2]);
      const me = getMe(db);
      if (!me) return notFound('No mock user');
      if (!convId) return badRequest('Bad conversation id');
      const content = (body?.content || '').trim();
      if (!content) return badRequest('Empty message');

      const msg = {
        id: db.nextIds.message++,
        conversation_id: convId,
        sender_id: me.id,
        sender_netid: me.netid,
        sender_name: me.display_name,
        content,
        created_at: new Date().toISOString()
      };
      db.messages.push(msg);
      return ok(msg);
    }

    return notFound(`Unknown POST ${path}`);
  },

  put: async (path, body) => {
    await sleep(150);
    const db = getDb();
    const { pathname } = parseQuery(path);
    const me = getMe(db);
    if (!me) return notFound('No mock user');

    if (pathname === '/users/me') {
      Object.assign(me, body || {});
      return ok(me);
    }

    if (pathname === '/users/me/platforms') {
      if (Array.isArray(body?.platforms)) {
        me.platforms = body.platforms.map(p => {
          const meta = db.platforms.find(x => x.id === p.platform_id);
          return {
            platform_id: p.platform_id,
            name: meta?.name || p.name || 'Platform',
            icon_key: meta?.icon_key || p.icon_key || 'pc',
            gamertag: p.gamertag || ''
          };
        });
      }
      return ok({ ok: true });
    }

    if (pathname === '/users/me/availability') {
      me.availability = Array.isArray(body?.slots) ? body.slots : me.availability;
      return ok({ ok: true });
    }

    const addGameMatch = pathname.match(/^\/users\/me\/games\/(\d+)$/);
    if (addGameMatch) {
      const gameId = Number(addGameMatch[1]);
      if (!gameId) return badRequest('Bad game id');
      const existing = (me.games || []).find(g => g.game_id === gameId);
      if (existing) Object.assign(existing, body || {});
      else me.games = [...(me.games || []), { game_id: gameId, ...(body || {}) }];
      return ok({ ok: true });
    }

    return notFound(`Unknown PUT ${path}`);
  },

  delete: async (path) => {
    await sleep(150);
    const db = getDb();
    const { pathname } = parseQuery(path);
    const me = getMe(db);
    if (!me) return notFound('No mock user');

    const delGameMatch = pathname.match(/^\/users\/me\/games\/(\d+)$/);
    if (delGameMatch) {
      const gameId = Number(delGameMatch[1]);
      me.games = (me.games || []).filter(g => g.game_id !== gameId);
      return ok({ ok: true });
    }

    return notFound(`Unknown DELETE ${path}`);
  }
};

export default api;
