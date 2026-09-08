import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link
          to="/"
          className="text-2xl font-bold tracking-tight text-gray-900"
        >
          HomeFix
        </Link>

        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="text-sm font-medium text-gray-600 transition hover:text-gray-900"
          >
            Home
          </Link>

          <Link
            to="/login"
            className="text-sm font-medium text-gray-600 transition hover:text-gray-900"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-700"
          >
            Register
          </Link>
        </div>
      </div>
    </nav>
  );
}
