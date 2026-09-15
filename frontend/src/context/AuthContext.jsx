import { createContext, useContext, useEffect } from "react";

import { useAuthStore } from "../stores/authStore";
import { refreshAccessToken } from "../services/authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.accessToken);
  const login = useAuthStore((state) => state.login);
  const logout = useAuthStore((state) => state.logout);
  const restoreSession = useAuthStore((state) => state.restoreSession);
  const isInitializing = useAuthStore((state) => state.isInitializing);

  useEffect(() => {
    const restore = async () => {
      try {
        const data = await refreshAccessToken();

        restoreSession({
          token: data.token,
          user: data.user,
        });
      } catch {
        logout();
      }
    };

    restore();
  }, [restoreSession, logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: Boolean(token),
        isInitializing,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
