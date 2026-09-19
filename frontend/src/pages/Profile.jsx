import { useEffect, useState } from "react";
import { getMe, updateMe } from "../services/userApi";
import { useAuthStore } from "../stores/authStore";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  const setAuthUser = useAuthStore((state) => state.setUser);
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMe();

        setUser(response.data);

        setFormData({
          firstname: response.data.firstname || "",
          lastname: response.data.lastname || "",
        });
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Failed to load profile. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setSuccess("");
    setError("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData({
      firstname: user.firstname || "",
      lastname: user.lastname || "",
    });

    setError("");
    setSuccess("");
    setIsEditing(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await updateMe(formData);

      setUser(response.data);
      setAuthUser(response.data);

      setFormData({
        firstname: response.data.firstname || "",
        lastname: response.data.lastname || "",
      });

      setSuccess("Profile updated successfully.");
      setIsEditing(false);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to update profile. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <p className="text-center text-gray-500">Loading profile...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error && !user) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="font-medium text-red-600">{error}</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>

          <p className="mt-2 text-gray-500">
            Manage your personal information and account details.
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
            <p className="text-sm font-medium text-green-700">{success}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
            <p className="text-sm font-medium text-red-700">{error}</p>
          </div>
        )}

        {/* Profile Card */}
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
          {/* Profile Header */}
          <div className="bg-gray-900 px-6 py-8 sm:px-8">
            <div className="flex items-center gap-5">
              {/* Avatar */}
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white text-2xl font-bold text-gray-900">
                {user.firstname?.charAt(0).toUpperCase()}
                {user.lastname?.charAt(0).toUpperCase()}
              </div>

              <div>
                <h2 className="text-2xl font-bold text-white">
                  {user.firstname} {user.lastname}
                </h2>

                <p className="mt-1 text-gray-300">{user.email}</p>

                <span className="mt-3 inline-block rounded-full bg-white/10 px-3 py-1 text-sm font-medium capitalize text-gray-200">
                  {user.role}
                </span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 sm:p-8">
            {isEditing ? (
              <form onSubmit={handleSubmit}>
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Edit Profile
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Update your personal information below.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {/* First Name */}
                  <div>
                    <label
                      htmlFor="firstname"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      First Name
                    </label>

                    <input
                      id="firstname"
                      name="firstname"
                      type="text"
                      value={formData.firstname}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
                    />
                  </div>

                  {/* Last Name */}
                  <div>
                    <label
                      htmlFor="lastname"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Last Name
                    </label>

                    <input
                      id="lastname"
                      name="lastname"
                      type="text"
                      value={formData.lastname}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
                    />
                  </div>

                  {/* Email - Read Only */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Email Address
                    </label>

                    <input
                      id="email"
                      type="email"
                      value={user.email}
                      disabled
                      className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-4 py-2.5 text-gray-500"
                    />

                    <p className="mt-1.5 text-xs text-gray-400">
                      Email cannot be changed here.
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-8 flex justify-end gap-3 border-t border-gray-200 pt-6">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={saving}
                    className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Account Information
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Your current account details.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {/* First Name */}
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <p className="text-sm font-medium text-gray-500">
                      First Name
                    </p>

                    <p className="mt-1 text-base font-semibold text-gray-900">
                      {user.firstname}
                    </p>
                  </div>

                  {/* Last Name */}
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <p className="text-sm font-medium text-gray-500">
                      Last Name
                    </p>

                    <p className="mt-1 text-base font-semibold text-gray-900">
                      {user.lastname}
                    </p>
                  </div>

                  {/* Email */}
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 sm:col-span-2">
                    <p className="text-sm font-medium text-gray-500">
                      Email Address
                    </p>

                    <p className="mt-1 text-base font-semibold text-gray-900">
                      {user.email}
                    </p>
                  </div>

                  {/* Role */}
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <p className="text-sm font-medium text-gray-500">
                      Account Type
                    </p>

                    <p className="mt-1 text-base font-semibold capitalize text-gray-900">
                      {user.role}
                    </p>
                  </div>

                  {/* Member Since */}
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <p className="text-sm font-medium text-gray-500">
                      Member Since
                    </p>

                    <p className="mt-1 text-base font-semibold text-gray-900">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-8 flex justify-end border-t border-gray-200 pt-6">
                  <button
                    type="button"
                    onClick={handleEdit}
                    className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800"
                  >
                    Edit Profile
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
