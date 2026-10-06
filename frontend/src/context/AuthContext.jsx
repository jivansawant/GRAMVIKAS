import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, profileAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [role, setRole] = useState(() => localStorage.getItem('user_role') || null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const res = await profileAPI.get();
      setProfile(res.data);
      return res.data;
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setProfile(null);
      }
      return null;
    }
  };

  // Initialize and verify authentication state on mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const res = await authAPI.getMe();
          setUser(res.data);
          setRole(res.data.role);
          localStorage.setItem('user_role', res.data.role);

          if (res.data.role === 'CITIZEN') {
            await fetchProfile();
          }
        } catch (err) {
          console.error('Session verification failed:', err);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (phoneNumber, password) => {
    const res = await authAPI.login({ phone_number: phoneNumber, password });
    const { access_token, role: userRole, user_id, phone_number } = res.data;

    localStorage.setItem('token', access_token);
    localStorage.setItem('user_role', userRole);
    setToken(access_token);
    setRole(userRole);

    const userData = { id: user_id, phone_number, role: userRole };
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));

    if (userRole === 'CITIZEN') {
      await fetchProfile();
    }

    return res.data;
  };

  const register = async (phoneNumber, password, selectedRole = 'CITIZEN') => {
    const res = await authAPI.register({
      phone_number: phoneNumber,
      password,
      role: selectedRole,
    });
    const { access_token, role: userRole, user_id, phone_number } = res.data;

    localStorage.setItem('token', access_token);
    localStorage.setItem('user_role', userRole);
    setToken(access_token);
    setRole(userRole);

    const userData = { id: user_id, phone_number, role: userRole };
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));

    return res.data;
  };

  const updateProfile = async (profileData) => {
    const res = await profileAPI.update(profileData);
    setProfile(res.data);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('user_role');
    setToken(null);
    setUser(null);
    setProfile(null);
    setRole(null);
  };

  const value = {
    user,
    profile,
    token,
    role,
    loading,
    isAuthenticated: !!token,
    isOfficial: role === 'PANCHAYAT_OFFICIAL',
    isCitizen: role === 'CITIZEN',
    hasProfile: !!profile,
    fetchProfile,
    updateProfile,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
