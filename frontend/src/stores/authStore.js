import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  accessToken: null,
  isInitializing: true,

  login: ({ token, user }) => {
    set({
      accessToken: token,
      user,
      isInitializing: false,
    });
  },

  setAccessToken: (accessToken) => {
    set({
      accessToken,
    });
  },

  setUser: (user) => {
    set({ user });
  },

  restoreSession: ({ token, user }) => {
    set({
      accessToken: token,
      user,
      isInitializing: false,
    });
  },

  logout: () => {
    set({
      accessToken: null,
      user: null,
      isInitializing: false,
    });
  },
}));
