import api from './api.js';

export const categoryService = {
  async getAllCategories() {
    try {
      const { data } = await api.get('/categories');
      return Array.isArray(data) ? data : [];
    } catch (error) {
      throw new Error(error.message || 'Failed to load categories.');
    }
  },

  async createCategory(categoryData) {
    try {
      const slug =
        categoryData.slug ||
        categoryData.name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

      const payload = {
        id: `cat-${Date.now()}`,
        name: categoryData.name.trim(),
        slug,
        description: categoryData.description?.trim() || '',
        isActive: categoryData.isActive ?? true,
      };
      const { data } = await api.post('/categories', payload);
      return data;
    } catch (error) {
      throw new Error(error.message || 'Failed to create category.');
    }
  },

  async updateCategory(id, updates) {
    try {
      const { data } = await api.patch(`/categories/${id}`, updates);
      return data;
    } catch (error) {
      throw new Error(error.message || 'Failed to update category.');
    }
  },

  async deleteCategory(id) {
    try {
      await api.delete(`/categories/${id}`);
      return id;
    } catch (error) {
      throw new Error(error.message || 'Failed to delete category.');
    }
  },
};
