import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, cartAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);

  // Initialize auth state from localStorage
  useEffect(() => {
    const token = localStorage.getItem('shopez_token');
    const savedUser = localStorage.getItem('shopez_user');
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        fetchCartCount();
      } catch {
        logout();
      }
    }
    setLoading(false);
  }, []);

  const fetchCartCount = useCallback(async () => {
    try {
      const token = localStorage.getItem('shopez_token');
      if (!token) return;
      const res = await cartAPI.get();
      setCartCount(res.data.itemCount || 0);
    } catch {
      setCartCount(0);
    }
  }, []);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { token, user: userData } = res.data;
    localStorage.setItem('shopez_token', token);
    localStorage.setItem('shopez_user', JSON.stringify(userData));
    setUser(userData);
    await fetchCartCount();
    return userData;
  };

  const register = async (name, email, password, confirmPassword) => {
    const res = await authAPI.register({ name, email, password, confirmPassword });
    const { token, user: userData } = res.data;
    localStorage.setItem('shopez_token', token);
    localStorage.setItem('shopez_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('shopez_token');
    localStorage.removeItem('shopez_user');
    setUser(null);
    setCartCount(0);
  };

  const updateCartCount = (count) => setCartCount(count);

  const isAdmin = user?.role === 'admin';
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isAdmin,
        cartCount,
        login,
        register,
        logout,
        fetchCartCount,
        updateCartCount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
