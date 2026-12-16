import { createContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import API from "../api/axios";
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from "../config";

interface AuthContextType {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  /** Name of the logged-in user. Null when logged out, or until it has loaded. */
  username: string | null;
  /** True for admins, who may manage categories. False when logged out, or until it has loaded. */
  isStaff: boolean;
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

  const [profile, setProfile] = useState<{ username: string; isStaff: boolean } | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    API.get<{ username: string; is_staff: boolean }>("users/profile/")
      .then((res) => {
        if (!cancelled) setProfile({ username: res.data.username, isStaff: res.data.is_staff });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const current = isAuthenticated ? profile : null;

  const login = async (username: string, password: string) => {
    setProfile(null);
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
    setProfile(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{
        login,
        logout,
        isAuthenticated,
        username: current?.username ?? null,
        isStaff: current?.isStaff ?? false,
      }}>
      {children}
    </AuthContext.Provider>
  );
};
