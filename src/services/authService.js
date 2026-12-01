import api from './api.js';
import { formatTodayIN } from '../utils/formatters.js';

function sanitizeUser(user) {
  if (!user) return null;
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

export const authService = {
  async checkEmailExists(email) {
    try {
      const normalized = email.trim().toLowerCase();
      const { data } = await api.get('/users');
      return Array.isArray(data) && data.some((u) => u.email.toLowerCase() === normalized);
    } catch (error) {
      throw new Error(error.message || 'Failed to verify email availability.');
    }
  },

  async checkPhoneExists(phone) {
    try {
      const normalized = String(phone || '').trim();
      const { data } = await api.get('/users');
      return Array.isArray(data) && data.some((u) => String(u.phone || '').trim() === normalized);
    } catch (error) {
      throw new Error(error.message || 'Failed to verify mobile number availability.');
    }
  },

  async login(identifier, password) {
    try {
      const raw = String(identifier || '').trim();
      const normalizedEmail = raw.toLowerCase();
      const digitsOnly = raw.replace(/\D/g, '');
      const normalizedPhone =
        digitsOnly.length === 12 && digitsOnly.startsWith('91')
          ? digitsOnly.slice(2)
          : digitsOnly;

      const { data } = await api.get('/users');
      const matched = Array.isArray(data)
        ? data.find(
            (u) =>
              u.email.toLowerCase() === normalizedEmail ||
              (normalizedPhone.length === 10 && String(u.phone) === normalizedPhone)
          )
        : null;

      if (!matched || matched.password !== password) {
        throw new Error('Invalid email, mobile number, or password.');
      }

      if (matched.status !== 'ACTIVE') {
        throw new Error('This account has been deactivated. Contact an administrator.');
      }

      return sanitizeUser(matched);
    } catch (error) {
      throw new Error(error.message || 'Login failed.');
    }
  },

  async register({ name, email, phone, password, city = 'Nagpur' }) {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedPhone = phone.trim();
      const exists = await this.checkEmailExists(normalizedEmail);
      if (exists) {
        throw new Error('An account with this email already exists.');
      }
      const phoneExists = await this.checkPhoneExists(normalizedPhone);
      if (phoneExists) {
        throw new Error('An account with this mobile number already exists.');
      }

      const payload = {
        id: `u-${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        password,
        role: 'USER',
        status: 'ACTIVE',
        city: city.trim(),
        createdAt: formatTodayIN(),
      };

      const { data } = await api.post('/users', payload);
      return sanitizeUser(data);
    } catch (error) {
      throw new Error(error.message || 'Registration failed.');
    }
  },

  async changePassword(userId, currentPassword, newPassword) {
    try {
      const { data: user } = await api.get(`/users/${userId}`);
      if (!user || user.password !== currentPassword) {
        throw new Error('Current password is incorrect.');
      }
      const { data: updated } = await api.patch(`/users/${userId}`, {
        password: newPassword,
      });
      return sanitizeUser(updated);
    } catch (error) {
      throw new Error(error.message || 'Failed to update password.');
    }
  },
};
