import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("homefix_user");

    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("homefix_token");
  });

  const login = (loginData) => {
    setToken(loginData.token);
    setUser(loginData.user);

    localStorage.setItem("homefix_token", loginData.token);
    localStorage.setItem("homefix_user", JSON.stringify(loginData.user));
  };

  const logout = () => {
    setToken(null);
    setUser(null);

    localStorage.removeItem("homefix_token");
    localStorage.removeItem("homefix_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: Boolean(token),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
