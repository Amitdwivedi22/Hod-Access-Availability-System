import React, { createContext, useState, useEffect, useContext } from "react";
import axios from "axios";

export const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  // Set default axios header
  if (token) {
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common["Authorization"];
  }

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password, role, employeeId) => {
    const { data } = await axios.post("http://localhost:5000/api/auth/login", { email, password, role, employeeId });
    if (data.success) {
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);
      return data.user;
    }
    return null; // Will be handled by the catch block realistically
  };

  const register = async (userData) => {
    const { data } = await axios.post("http://localhost:5000/api/auth/register", userData);
    if (data.success) {
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);
      return data.user;
    }
    return null;
  };

  const logout = async () => {
    try {
      await axios.post("http://localhost:5000/api/auth/logout");
    } catch (e) {
      console.error(e);
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  // ── Password Reset Helpers ─────────────────────────────────────────────────

  const forgotPassword = async (email) => {
    const { data } = await axios.post(
      "http://localhost:5000/api/auth/forgot-password",
      { email }
    );
    return data;
  };

  const verifyOTP = async (email, otp) => {
    const { data } = await axios.post(
      "http://localhost:5000/api/auth/verify-otp",
      { email, otp }
    );
    return data;
  };

  const resetPassword = async (email, otp, newPassword) => {
    const { data } = await axios.post(
      "http://localhost:5000/api/auth/reset-password",
      { email, otp, newPassword }
    );
    return data;
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      isInitializing: loading,
      isAuthenticated: !!user,
      login,
      logout,
      register,
      forgotPassword,
      verifyOTP,
      resetPassword,
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
