import api from './api.js';
import { formatTodayIN } from '../utils/formatters.js';

export const favoriteService = {
  async getFavoritesByUser(userId) {
    try {
      const { data } = await api.get('/favorites');
      return Array.isArray(data)
        ? data.filter((item) => String(item.userId) === String(userId))
        : [];
    } catch (error) {
      throw new Error(error.message || 'Failed to load favourites.');
    }
  },

  async addFavorite(userId, propertyId) {
    try {
      const existing = await this.getFavoritesByUser(userId);
      const found = existing.find((item) => item.propertyId === propertyId);
      if (found) {
        return found;
      }
      const payload = {
        id: `fav-${Date.now()}`,
        userId,
        propertyId,
        createdAt: formatTodayIN(),
      };
      const { data } = await api.post('/favorites', payload);
      return data;
    } catch (error) {
      throw new Error(error.message || 'Failed to add to favourites.');
    }
  },

  async removeFavorite(favoriteId) {
    try {
      await api.delete(`/favorites/${favoriteId}`);
      return favoriteId;
    } catch (error) {
      throw new Error(error.message || 'Failed to remove from favourites.');
    }
  },
};
