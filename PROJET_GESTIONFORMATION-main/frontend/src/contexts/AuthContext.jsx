import React, { createContext, useState, useContext, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const normalizeRole = (role) => {
  if (!role) return null;
  if (role === "administrateur") return "admin";
  if (role === "responsable") return "responsable";
  if (role === "simple_utilisateur" || role === "utilisateur") return "simple";
  return role.toLowerCase();
};

export const AuthProvider = ({ children }) => {
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    let role = localStorage.getItem("role");
    if (token && role) {
      const normalized = normalizeRole(role);
      setUserRole(normalized);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      // Optionnel : mettre à jour localStorage avec la valeur normalisée
      if (normalized !== role) localStorage.setItem("role", normalized);
    }
    setLoading(false);
  }, []);

  const login = async (login, password) => {
    try {
      const response = await api.post("/auth/login", { login, password });
      const { token, role } = response.data;
      const normalizedRole = normalizeRole(role);
      localStorage.setItem("token", token);
      localStorage.setItem("role", normalizedRole);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      setUserRole(normalizedRole);
      return true;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    delete api.defaults.headers.common["Authorization"];
    setUserRole(null);
  };

  const isAuthenticated = !!localStorage.getItem("token");

  return (
    <AuthContext.Provider value={{ userRole, login, logout, isAuthenticated, loading }}>
      {children}
    </AuthContext.Provider>
  );
};