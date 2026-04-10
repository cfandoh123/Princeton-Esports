import { create } from 'zustand';
import api from '../lib/api';

const useGameStore = create((set) => ({
  games: [],
  categories: [],
  loading: false,

  fetchGames: async (category) => {
    set({ loading: true });
    try {
      const params = category ? `?category=${category}` : '';
      const res = await api.get(`/games${params}`);
      set({ games: res.data, loading: false });
    } catch (err) {
      console.error('Failed to fetch games:', err);
      set({ loading: false });
    }
  },

  fetchCategories: async () => {
    try {
      const res = await api.get('/games/categories');
      set({ categories: res.data });
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  }
}));

export default useGameStore;
