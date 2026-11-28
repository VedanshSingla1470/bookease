
import {
  createContext,
  useContext,
  useState,
} from "react";

import {
  loginUser,
  registerUser,
} from "../services/auth.service";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem("bookease_token")
  );

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("bookease_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const saveSession = (response) => {
    // Supports either a direct response or a nested data response.
    const payload = response?.data ?? response;
    const accessToken = payload?.token ?? payload?.accessToken;
    const authenticatedUser = payload?.user ?? null;

    if (!accessToken) {
      throw new Error("Authentication token was not returned by the server.");
    }

    localStorage.setItem("bookease_token", accessToken);

    if (authenticatedUser) {
      localStorage.setItem(
        "bookease_user",
        JSON.stringify(authenticatedUser)
      );
    }

    setToken(accessToken);
    setUser(authenticatedUser);
  };

  const register = async (userData) => {
    const response = await registerUser(userData);
    saveSession(response);
    return response;
  };

  const login = async (credentials) => {
    const response = await loginUser(credentials);
    saveSession(response);
    return response;
  };

  const logout = () => {
    localStorage.removeItem("bookease_token");
    localStorage.removeItem("bookease_user");

    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token),
    register,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
