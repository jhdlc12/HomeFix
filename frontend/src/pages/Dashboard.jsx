import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { isAuthenticated, user } = useAuth();

  console.log("Dashboard auth:", {
    isAuthenticated,
    user,
  });

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <section className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>

        <p className="mt-2 text-gray-600">
          You are viewing a protected HomeFix page.
        </p>

        <p className="mt-4">Authenticated: {String(isAuthenticated)}</p>

        <p>User: {user?.email || "No user"}</p>
      </section>
    </main>
  );
}
