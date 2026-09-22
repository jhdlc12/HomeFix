import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";

import AppLayout from "./layouts/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ServiceDetails from "./pages/ServiceDetails";
import CreateService from "./pages/CreateService";
import EditService from "./pages/EditService";
import BookingDetails from "./pages/BookingDetails";

import { useAuthStore } from "./stores/authStore";
import { refreshAccessToken } from "./services/authApi";
import Profile from "./pages/Profile";

let sessionPromise = null;
let sessionInitialized = false;
export default function App() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const restoreSession = useAuthStore((state) => state.restoreSession);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    const initializeSession = async () => {
      if (sessionInitialized) {
        return;
      }

      sessionInitialized = true;

      try {
        if (!sessionPromise) {
          sessionPromise = refreshAccessToken();
        }

        const data = await sessionPromise;

        restoreSession({
          token: data.token,
          user: data.user,
        });
      } catch {
        logout();
      } finally {
        sessionPromise = null;
      }
    };

    initializeSession();
  }, [restoreSession, logout]);

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/services/create" element={<CreateService />} />

          <Route path="/services/:id" element={<ServiceDetails />} />
          <Route path="/services/:id/edit" element={<EditService />} />
          <Route path="/bookings/:id" element={<BookingDetails />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>
    </Routes>
  );
}
