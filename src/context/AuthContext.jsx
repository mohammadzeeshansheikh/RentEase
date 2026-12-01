import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService.js';
import { userService } from '../services/userService.js';

const AuthContext = createContext(null);
const AUTH_STORAGE_KEY = 'rentease-auth-user';

function readStoredUser() {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStoredUser(user) {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    if (user) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Learning-project mock authentication context backed by JSON Server and localStorage.
 * Production deployments require server-issued sessions/JWTs and hashed credentials.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser());
  const [loading, setLoading] = useState(() => Boolean(readStoredUser()));

  useEffect(() => {
    let active = true;
    const stored = readStoredUser();
    if (!stored?.id) {
      setLoading(false);
      return undefined;
    }

    userService
      .getUserById(stored.id)
      .then((freshUser) => {
        if (!active) return;
        if (!freshUser || freshUser.status !== 'ACTIVE') {
          setUser(null);
          writeStoredUser(null);
        } else {
          setUser(freshUser);
          writeStoredUser(freshUser);
        }
      })
      .catch(() => {
        // Keep stored session if JSON Server is temporarily unreachable
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password) => {
    const authenticatedUser = await authService.login(email, password);
    setUser(authenticatedUser);
    writeStoredUser(authenticatedUser);
    return authenticatedUser;
  };

  const register = async (formData) => {
    const createdUser = await authService.register(formData);
    setUser(createdUser);
    writeStoredUser(createdUser);
    return createdUser;
  };

  const updateAuthUser = (updatedUser) => {
    setUser(updatedUser);
    writeStoredUser(updatedUser);
  };

  const logout = () => {
    setUser(null);
    writeStoredUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'ADMIN',
        isUser: user?.role === 'USER',
        login,
        register,
        updateAuthUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
