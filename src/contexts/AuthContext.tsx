import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "@/components/ui/use-toast";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://auth-worker.petersenrj.workers.dev/api";

const AUTH_TOKEN_KEY = "auth_token";
const USER_INFO_KEY = "user_info";

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  loginWithGoogle: (credential: string) => Promise<boolean>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const clearAccountState = () => {
  // Move legacy shared-browser caches out of the guest workspace before sign-out.
  try {
    const previous = JSON.parse(localStorage.getItem(USER_INFO_KEY) || "null");
    if (previous?.id) for (const key of ["kitItems", "foodItems", "foodPeopleCount", "kitPeopleCount", "preparednessData"]) {
      const value = localStorage.getItem(key);
      const scoped = `rhq:${previous.id}:${key}`;
      if (value !== null && localStorage.getItem(scoped) === null) localStorage.setItem(scoped, value);
      localStorage.removeItem(key);
    }
  } catch { /* Invalid legacy account metadata is not imported. */ }
  localStorage.removeItem(USER_INFO_KEY);
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem("active_organization");
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/data`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        });

        if (!response.ok) {
          clearAccountState();
          return;
        }

        const data = await response.json();
        if (data.user?.id && data.user?.email) {
          const userInfo: User = data.user;
          localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo));
          setUser(userInfo);
        } else {
          clearAccountState();
        }
      } catch (error) {
        console.error("Authentication check failed:", error);
        const storedUser = localStorage.getItem(USER_INFO_KEY);
        if (storedUser) {
          try {
            setUser(JSON.parse(storedUser));
          } catch {
            clearAccountState();
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    void checkAuth();
  }, []);

  const loginWithGoogle = useCallback(async (credential: string) => {
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential }),
      });
      const data = await response.json();

      if (!response.ok || !data.token || !data.user) {
        toast({
          title: "Google sign-in failed",
          description:
            data.error || "We could not verify your Google account. Please try again.",
          variant: "destructive",
        });
        return false;
      }

      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      localStorage.setItem(USER_INFO_KEY, JSON.stringify(data.user));
      setUser(data.user);

      toast({
        title: "Welcome to RelianceHQ",
        description: "Your preparedness data will now sync securely.",
      });
      return true;
    } catch (error) {
      console.error("Google sign-in failed:", error);
      toast({
        title: "Unable to sign in",
        description: "Check your connection and try again.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);

    try {
      if (token) {
        await fetch(`${API_URL}/logout`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
      }
    } catch (error) {
      console.error("Server logout failed:", error);
    } finally {
      clearAccountState();
      setUser(null);
      window.google?.accounts.id.disableAutoSelect();
      toast({ title: "Signed out" });
    }
  }, []);

  const deleteAccount = useCallback(async () => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) return false;

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/delete-account`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const data = await response.json();
        toast({
          title: "Account deletion failed",
          description: data.error || "Please try again.",
          variant: "destructive",
        });
        return false;
      }

      const removedUser = JSON.parse(localStorage.getItem(USER_INFO_KEY) || "null");
      clearAccountState();
      if (removedUser?.id) Object.keys(localStorage).filter(key => key.startsWith(`rhq:${removedUser.id}:`)).forEach(key => localStorage.removeItem(key));
      localStorage.removeItem("kitItems");
      localStorage.removeItem("foodItems");
      localStorage.removeItem("foodPeopleCount");
      localStorage.removeItem("kitPeopleCount");
      localStorage.removeItem("preparednessData");
      setUser(null);
      window.google?.accounts.id.disableAutoSelect();
      toast({
        title: "Account deleted",
        description: "Your account and saved preparedness data were removed.",
      });
      return true;
    } catch (error) {
      console.error("Account deletion failed:", error);
      toast({
        title: "Account deletion failed",
        description: "Check your connection and try again.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      loginWithGoogle,
      logout,
      deleteAccount,
    }),
    [user, isLoading, loginWithGoogle, logout, deleteAccount],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              type?: "standard" | "icon";
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
              shape?: "rectangular" | "pill" | "circle" | "square";
              logo_alignment?: "left" | "center";
              width?: number;
            },
          ) => void;
          disableAutoSelect: () => void;
        };
      };
    };
  }
}
