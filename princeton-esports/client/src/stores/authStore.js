import { create } from 'zustand';
import api from '../lib/api';

const useAuthStore = create((set, get) => ({
  user: null,
  authenticated: false,
  loading: true,

  checkAuth: async () => {
    try {
      // Frontend-only mode: assume a mock signed-in user exists.
      const profile = await api.get('/users/me');
      set({ user: profile.data, authenticated: true, loading: false });
    } catch (err) {
      console.error('Auth check failed:', err);
      set({ user: null, authenticated: false, loading: false });
    }
  },

  login: () => {
    // Frontend-only mode: no CAS. Just mark as authenticated (checkAuth loads profile).
    set({ authenticated: true });
    get().checkAuth();
  },

  logout: () => {
    set({ user: null, authenticated: false });
  },

  logoutCAS: () => {
    set({ user: null, authenticated: false });
  },

  refreshProfile: async () => {
    try {
      const profile = await api.get('/users/me');
      set({ user: profile.data });
    } catch (err) {
      console.error('Profile refresh failed:', err);
    }
  }
}));

export default useAuthStore;
