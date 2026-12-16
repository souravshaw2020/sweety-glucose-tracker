import { useEffect, useState } from "react";

import AuthContext from "./AuthContext";

import {
  loginUser,
  registerUser,
  logoutUser,
  getCurrentUser,
} from "../api/authApi";

import api from "../api/axios";

import getErrorMessage from "../utils/getErrorMessage";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [sessionError, setSessionError] = useState("");

  // Verify session when application loads
  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const response = await getCurrentUser();

        if (active) {
          setUser(response.data.user);
        }
      } catch (error) {
        if (!active) return;

        setUser(null);

        if (error.response?.status !== 401) {
          setSessionError(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  // Handle expired sessions
  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,

      (error) => {
        const url = error.config?.url;

        const isAuthRequest = url === "/auth/login" || url === "/auth/register";

        if (error.response?.status === 401 && !isAuthRequest) {
          setUser(null);
        }

        return Promise.reject(error);
      },
    );

    return () => {
      api.interceptors.response.eject(interceptor);
    };
  }, []);

  // Login
  const login = async (credentials) => {
    const response = await loginUser(credentials);

    setUser(response.data.user);

    setSessionError("");

    return response;
  };

  // Register
  const register = async (userData) => {
    const response = await registerUser(userData);

    setUser(response.data.user);

    setSessionError("");

    return response;
  };

  // Logout
  const logout = async () => {
    const response = await logoutUser();

    setUser(null);

    return response;
  };

  const value = {
    user,

    loading,

    sessionError,

    isAuthenticated: Boolean(user),

    login,

    register,

    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
