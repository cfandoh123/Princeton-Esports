import { create } from 'zustand';
import api from '../lib/api';

const useChatStore = create((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messages: new Map(), // convId -> message[]
  typingUsers: new Map(), // convId -> Set<netid>

  fetchConversations: async () => {
    try {
      const res = await api.get('/conversations');
      set({ conversations: res.data });
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
    }
  },

  setActiveConversation: (convId) => {
    set({ activeConversationId: convId });
  },

  fetchMessages: async (convId, before) => {
    try {
      const params = before ? `?before=${before}&limit=50` : '?limit=50';
      const res = await api.get(`/conversations/${convId}/messages${params}`);
      set(state => {
        const next = new Map(state.messages);
        const existing = next.get(convId) || [];
        next.set(convId, before ? [...res.data, ...existing] : res.data);
        return { messages: next };
      });
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  },

  sendMessage: async (convId, content) => {
    try {
      const res = await api.post(`/conversations/${convId}/messages`, { content });
      const message = res.data;
      set(state => {
        const next = new Map(state.messages);
        const existing = next.get(convId) || [];
        next.set(convId, [...existing, message]);
        return { messages: next };
      });
      get().fetchConversations();
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  },

  initSocket: () => {
    // Frontend-only mode: no realtime socket.
    return () => {};
  }
}));

export default useChatStore;
