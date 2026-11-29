import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { initSocket, disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('bidme_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  // Check current session on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('bidme_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.get('/auth/me');
        if (res.data?.data) {
          setUser(res.data.data);
          localStorage.setItem('bidme_user', JSON.stringify(res.data.data));
          initSocket();
        }
      } catch (err) {
        console.warn('Session verification failed:', err.message);
        localStorage.removeItem('bidme_token');
        localStorage.removeItem('bidme_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { user: userData, token } = res.data.data;
    setUser(userData);
    localStorage.setItem('bidme_token', token);
    localStorage.setItem('bidme_user', JSON.stringify(userData));
    initSocket();
    return userData;
  };

  const register = async (name, username, email, password, role = 'buyer') => {
    const res = await api.post('/auth/register', { name, username, email, password, role });
    return res.data;
  };

  const verifyOtp = async (email, otp) => {
    const res = await api.post('/auth/verify-otp', { email, otp });
    const { user: userData, token } = res.data.data;
    setUser(userData);
    localStorage.setItem('bidme_token', token);
    localStorage.setItem('bidme_user', JSON.stringify(userData));
    initSocket();
    return userData;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // ignore
    }
    localStorage.removeItem('bidme_token');
    localStorage.removeItem('bidme_user');
    setUser(null);
    disconnectSocket();
  };

  const updateUser = (updated) => {
    const merged = { ...user, ...updated };
    setUser(merged);
    localStorage.setItem('bidme_user', JSON.stringify(merged));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isSeller: user?.role === 'seller' || user?.role === 'admin',
        isAdmin: user?.role === 'admin',
        login,
        register,
        verifyOtp,
        logout,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
