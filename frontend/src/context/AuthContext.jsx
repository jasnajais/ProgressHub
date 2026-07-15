import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

// Use relative path for production so it hits the same domains Express server
const API_URL = import.meta.env.PROD ? '/api' : (import.meta.env.VITE_API_URL || 'http://localhost:5000/api');

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);
  const [setupComplete, setSetupComplete] = useState(true); // assume true until checked

  // Sync token to localStorage and update axios headers
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Check if system has been initialized (admin exists)
  const checkSetupStatus = async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/setup`);
      setSetupComplete(response.data.adminExists);
      return response.data.adminExists;
    } catch (error) {
      console.error('Failed to check setup status:', error.message);
      return true; // assume setup complete on error
    }
  };

  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  // Load user profile on startup if token exists
  useEffect(() => {
    const initialize = async () => {
      await checkSetupStatus();
      if (token) {
        try {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const response = await axios.get(`${API_URL}/auth/me`);
          setUser(response.data);
        } catch (error) {
          console.error('Failed to load user profile:', error.message);
          logout();
        }
      }
      setLoading(false);
    };
    initialize();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/auth/login`, { email, password });
      const { token: userToken, ...userInfo } = response.data;
      setToken(userToken);
      setUser(userInfo);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please verify credentials.',
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/auth/register`, userData);
      const { token: userToken, ...userInfo } = response.data;
      setToken(userToken);
      setUser(userInfo);
      setSetupComplete(true);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed.',
      };
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, API_URL, setupComplete, checkSetupStatus }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
