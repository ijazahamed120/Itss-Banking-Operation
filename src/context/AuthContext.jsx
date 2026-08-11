import React, { createContext, useState, useEffect } from 'react';
import { USER_ROLES } from '../utils/constants.js';

export const AuthContext = createContext(null);

/**
 * Stage 2 Demonstration Mock Accounts
 */
export const DEMO_USERS = [
  {
    id: 'EMP-001',
    email: 'admin@itss.com',
    password: 'demo123',
    name: 'Sarah Jenkins',
    role: USER_ROLES.ADMIN,
  },
  {
    id: 'EMP-002',
    email: 'compliance@itss.com',
    password: 'demo123',
    name: 'Sarah Jenkins',
    role: USER_ROLES.COMPLIANCE_OFFICER,
  },
  {
    id: 'EMP-003',
    email: 'analyst@itss.com',
    password: 'demo123',
    name: 'Michael Raj',
    role: USER_ROLES.RISK_ANALYST,
  },
  {
    id: 'EMP-004',
    email: 'auditor@itss.com',
    password: 'demo123',
    name: 'Priya Sharma',
    role: USER_ROLES.AUDITOR,
  },
];

const SESSION_STORAGE_KEY = 'itss_mock_session';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore mock session from localStorage on initial render
  useEffect(() => {
    try {
      const storedSession = localStorage.getItem(SESSION_STORAGE_KEY);
      if (storedSession) {
        const parsed = JSON.parse(storedSession);
        // Verify valid structure
        if (parsed && parsed.email && parsed.role) {
          setUser(parsed);
        }
      }
    } catch (e) {
      console.warn('Failed to restore mock session from localStorage:', e);
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Mock authentication logic
   * @param {object} credentials - { email, password, rememberMe }
   * @returns {Promise<object>} authenticated user object
   */
  const login = async ({ email, password, rememberMe = true }) => {
    setLoading(true);

    // Simulate small authentication network delay (500ms)
    await new Promise((resolve) => setTimeout(resolve, 500));

    const sanitizedEmail = String(email || '').trim().toLowerCase();
    const sanitizedPassword = String(password || '').trim();

    // Check credentials against DEMO_USERS
    const foundUser = DEMO_USERS.find(
      (u) =>
        (u.email.toLowerCase() === sanitizedEmail || u.id.toLowerCase() === sanitizedEmail) &&
        u.password === sanitizedPassword
    );

    if (!foundUser) {
      setLoading(false);
      throw new Error('Invalid employee ID or password. Please try again.');
    }

    // Create safe user session object (NO PASSWORDS)
    const sessionUser = {
      id: foundUser.id,
      name: foundUser.name,
      email: foundUser.email,
      role: foundUser.role,
    };

    setUser(sessionUser);

    if (rememberMe) {
      try {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
      } catch (e) {
        console.warn('Failed to save mock session:', e);
      }
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }

    setLoading(false);
    return sessionUser;
  };

  /**
   * Logout authenticated user
   */
  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (e) {
      console.warn('Failed to clear mock session:', e);
    }
  };

  const value = {
    user,
    isAuthenticated: Boolean(user),
    loading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
