import { createContext, useState } from "react";
import type { ReactNode } from "react";
import API from "../api/axios";
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from "../config";

interface AuthContextType {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
export { AuthContext };

type Props = {
  children: ReactNode;
};

export const AuthProvider = ({ children }: Props) => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!localStorage.getItem(ACCESS_TOKEN_KEY),
  );

  const login = async (username: string, password: string) => {
    try {
      const res = await API.post("users/token/", { username, password });

      localStorage.setItem(ACCESS_TOKEN_KEY, res.data.access);
      localStorage.setItem(REFRESH_TOKEN_KEY, res.data.refresh);

      setIsAuthenticated(true);
    } catch (error) {
      console.error("Login failed", error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};
