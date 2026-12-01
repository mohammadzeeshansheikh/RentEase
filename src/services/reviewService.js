import api from './api.js';
import { formatTodayIN } from '../utils/formatters.js';

export const reviewService = {
  async getAllReviews() {
    try {
      const { data } = await api.get('/reviews');
      return Array.isArray(data) ? data : [];
    } catch (error) {
      throw new Error(error.message || 'Failed to load reviews.');
    }
  },

  async getReviewsByProperty(propertyId) {
    try {
      const { data } = await api.get('/reviews');
      return Array.isArray(data)
        ? data.filter((item) => String(item.propertyId) === String(propertyId))
        : [];
    } catch (error) {
      throw new Error(error.message || 'Failed to load property reviews.');
    }
  },

  async createReview({ propertyId, userId, userName, rating, comment }) {
    try {
      const payload = {
        id: `rev-${Date.now()}`,
        propertyId,
        userId,
        userName,
        rating: Number(rating),
        comment: comment.trim(),
        createdAt: formatTodayIN(),
      };
      const { data } = await api.post('/reviews', payload);
      return data;
    } catch (error) {
      throw new Error(error.message || 'Failed to submit review.');
    }
  },

  async deleteReview(id) {
    try {
      await api.delete(`/reviews/${id}`);
      return id;
    } catch (error) {
      throw new Error(error.message || 'Failed to delete review.');
    }
  },
};
