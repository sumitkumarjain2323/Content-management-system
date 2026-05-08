/**
 * Authentication Context - Manages user authentication state
 */

import { createContext, useState, useEffect, useCallback } from 'react';
import AuthService from '../services/auth.service';
import TokenStore from '../utils/tokenStore';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Rehydrate user from stored token on mount
  useEffect(() => {
    const token = TokenStore.get();
    
    if (token) {
      // Token exists, fetch user profile
      AuthService.getProfile()
        .then((user) => {
          setAuthState({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
        })
        .catch((error) => {
          console.error('Failed to rehydrate user:', error);
          // Token is invalid, clear it
          TokenStore.remove();
          setAuthState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        });
    } else {
      // No token, user is not authenticated
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  }, []);

  /**
   * Login with credentials
   * @param {{ email: string, password: string }} credentials
   * @returns {Promise<Object>} User object
   */
  const login = useCallback(async (credentials) => {
    try {
      const { user, token } = await AuthService.login(credentials);
      
      setAuthState({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
      
      return user;
    } catch (error) {
      setAuthState((prev) => ({
        ...prev,
        isLoading: false,
      }));
      throw error;
    }
  }, []);

  /**
   * Logout and clear authentication state
   */
  const logout = useCallback(() => {
    AuthService.logout();
    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  /**
   * Update user data in state
   * @param {Object} userData - Updated user data
   */
  const updateUser = useCallback((userData) => {
    setAuthState((prev) => ({
      ...prev,
      user: { ...prev.user, ...userData },
    }));
  }, []);

  const value = {
    ...authState,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
