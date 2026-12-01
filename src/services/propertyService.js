import api from './api.js';
import { formatTodayIN } from '../utils/formatters.js';

export const propertyService = {
  async getAllProperties(params = {}) {
    try {
      const { data } = await api.get('/properties', { params });
      return Array.isArray(data) ? data : [];
    } catch (error) {
      throw new Error(error.message || 'Failed to load properties.');
    }
  },

  async getPropertyById(id) {
    try {
      const { data } = await api.get(`/properties/${id}`);
      return data;
    } catch (error) {
      throw new Error(error.message || 'Failed to load property details.');
    }
  },

  async createProperty(propertyData) {
    try {
      const payload = {
        ...propertyData,
        id: propertyData.id || `prop-${Date.now()}`,
        availabilityStatus: propertyData.availabilityStatus || 'AVAILABLE',
        featured: Boolean(propertyData.featured),
        createdAt: propertyData.createdAt || formatTodayIN(),
      };
      const { data } = await api.post('/properties', payload);
      return data;
    } catch (error) {
      throw new Error(error.message || 'Failed to create property.');
    }
  },

  async updateProperty(id, updates) {
    try {
      const { data } = await api.patch(`/properties/${id}`, updates);
      return data;
    } catch (error) {
      throw new Error(error.message || 'Failed to update property.');
    }
  },

  async deleteProperty(id) {
    try {
      await api.delete(`/properties/${id}`);
      return id;
    } catch (error) {
      throw new Error(error.message || 'Failed to delete property.');
    }
  },
};
