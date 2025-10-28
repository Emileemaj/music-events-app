import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  useEffect(() => {
    // Check if admin is logged in from localStorage
    const storedToken = localStorage.getItem('adminToken');
    if (storedToken) {
      // Verify token with backend
      verifyToken(storedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async (tokenToVerify) => {
    try {
      const response = await api.get('/api/auth/verify', {
        headers: { Authorization: `Bearer ${tokenToVerify}` }
      });
      
      if (response.data.valid) {
        setToken(tokenToVerify);
        setIsAdmin(true);
        // Set default authorization header for all requests
        api.defaults.headers.common['Authorization'] = `Bearer ${tokenToVerify}`;
      } else {
        localStorage.removeItem('adminToken');
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      localStorage.removeItem('adminToken');
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      const response = await api.post('/api/auth/login', { username, password });
      
      if (response.data.token) {
        const newToken = response.data.token;
        setToken(newToken);
        setIsAdmin(true);
        localStorage.setItem('adminToken', newToken);
        // Set default authorization header for all requests
        api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  const logout = () => {
    setIsAdmin(false);
    setToken(null);
    localStorage.removeItem('adminToken');
    delete api.defaults.headers.common['Authorization'];
  };

  const value = {
    isAdmin,
    token,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
