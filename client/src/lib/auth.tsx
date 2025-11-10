import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { Company } from "@shared/schema";

interface AuthContextType {
  company: Company | null;
  token: string | null;
  login: (company: Company, token: string) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [company, setCompany] = useState<Company | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("auth_token");
    const storedCompany = localStorage.getItem("auth_company");

    if (storedToken && storedCompany) {
      try {
        setToken(storedToken);
        setCompany(JSON.parse(storedCompany));
      } catch (error) {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_company");
      }
    }
    setIsLoading(false);
  }, []);

  const login = (newCompany: Company, newToken: string) => {
    setCompany(newCompany);
    setToken(newToken);
    localStorage.setItem("auth_token", newToken);
    localStorage.setItem("auth_company", JSON.stringify(newCompany));
  };

  const logout = () => {
    setCompany(null);
    setToken(null);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_company");
  };

  return (
    <AuthContext.Provider value={{ company, token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
