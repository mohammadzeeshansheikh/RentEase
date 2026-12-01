import api from './api.js';

function sanitizeUser(user) {
  if (!user) return null;
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

export const userService = {
  async getAllUsers() {
    try {
      const { data } = await api.get('/users');
      return Array.isArray(data) ? data.map(sanitizeUser) : [];
    } catch (error) {
      throw new Error(error.message || 'Failed to load users.');
    }
  },

  async getUserById(id) {
    try {
      const { data } = await api.get(`/users/${id}`);
      return sanitizeUser(data);
    } catch (error) {
      throw new Error(error.message || 'Failed to load user details.');
    }
  },

  async updateUser(id, updates) {
    try {
      const { data } = await api.patch(`/users/${id}`, updates);
      return sanitizeUser(data);
    } catch (error) {
      throw new Error(error.message || 'Failed to update user.');
    }
  },

  async toggleUserStatus(id, currentStatus) {
    try {
      const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      const { data } = await api.patch(`/users/${id}`, { status: nextStatus });
      return sanitizeUser(data);
    } catch (error) {
      throw new Error(error.message || 'Failed to update user status.');
    }
  },

  async deleteUser(id) {
    try {
      await api.delete(`/users/${id}`);
      return id;
    } catch (error) {
      throw new Error(error.message || 'Failed to delete user.');
    }
  },
};
