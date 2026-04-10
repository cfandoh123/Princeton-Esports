import { create } from 'zustand';
import api from '../lib/api';

const usePresenceStore = create((set, get) => ({
  onlineUsers: new Map(),

  init: () => {
    // Frontend-only mode: derive a small "online" list from mock users.
    let cancelled = false;
    (async () => {
      try {
        const me = await api.get('/users/me');
        if (cancelled) return;
        // Mark a couple of users as "online" for UI.
        const candidates = [
          { userId: me.data.id, netid: me.data.netid, displayName: me.data.display_name, avatarUrl: me.data.avatar_url, status: 'Online' }
        ];
        set({ onlineUsers: new Map(candidates.map(u => [u.userId, u])) });
      } catch {
        set({ onlineUsers: new Map() });
      }
    })();

    return () => { cancelled = true; };
  },

  updateStatus: (status) => {
    set(state => {
      const next = new Map(state.onlineUsers);
      // Best-effort: update the first (assumed "me") entry.
      const firstKey = next.keys().next().value;
      if (firstKey != null) {
        const existing = next.get(firstKey);
        if (existing) next.set(firstKey, { ...existing, status });
      }
      return { onlineUsers: next };
    });
  }
}));

export default usePresenceStore;
