import api from './api.js';
import { formatTodayIN } from '../utils/formatters.js';

export const rentalService = {
  async getAllRequests() {
    try {
      const { data } = await api.get('/rentalRequests');
      return Array.isArray(data) ? data : [];
    } catch (error) {
      throw new Error(error.message || 'Failed to load rental requests.');
    }
  },

  async getRequestsByUser(userId) {
    try {
      const { data } = await api.get('/rentalRequests');
      return Array.isArray(data)
        ? data.filter((item) => String(item.userId) === String(userId))
        : [];
    } catch (error) {
      throw new Error(error.message || 'Failed to load your rental requests.');
    }
  },

  async createRequest(requestData) {
    try {
      const payload = {
        ...requestData,
        id: `req-${Date.now()}`,
        status: 'PENDING',
        createdAt: formatTodayIN(),
      };
      const { data } = await api.post('/rentalRequests', payload);
      return data;
    } catch (error) {
      throw new Error(error.message || 'Failed to submit rental request.');
    }
  },

  async updateRequestStatus(id, status) {
    try {
      const { data } = await api.patch(`/rentalRequests/${id}`, { status });
      return data;
    } catch (error) {
      throw new Error(error.message || 'Failed to update request status.');
    }
  },

  async cancelRequest(id) {
    try {
      const { data } = await api.patch(`/rentalRequests/${id}`, { status: 'CANCELLED' });
      return data;
    } catch (error) {
      throw new Error(error.message || 'Failed to cancel rental request.');
    }
  },
};
