"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  id: string;
  username: string;
  email: string;
  displayName: string;
};

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        const data = (await response.json()) as {
          authenticated?: boolean;
          user?: User;
        };

        if (!response.ok || !data.authenticated || !data.user) {
          router.replace("/login");
          return;
        }

        setUser(data.user);
        setDisplayName(data.user.displayName);
        setEmail(data.user.email);
      } catch (error) {
        console.error("PROFILE_ERROR:", error);
        router.replace("/login");
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, [router]);

  async function handleSave() {
    setError("");
    setSuccess("");

    if (!displayName.trim() || !email.trim()) {
      setError("Display Name و Email الزامی هستند.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          displayName: displayName.trim(),
          email: email.trim(),
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        message?: string;
        user?: {
          displayName: string;
          email: string;
        };
      };

      if (!response.ok || !data.user) {
        setError(data.error || "بروزرسانی پروفایل انجام نشد.");
        return;
      }

      setUser((current) =>
        current
          ? {
              ...current,
              displayName: data.user!.displayName,
              email: data.user!.email,
            }
          : current
      );

      setDisplayName(data.user.displayName);
      setEmail(data.user.email);

      setEditing(false);
      setSuccess(data.message || "پروفایل با موفقیت بروزرسانی شد.");
    } catch (error) {
      console.error("PROFILE_UPDATE_ERROR:", error);
      setError("خطایی هنگام ذخیره اطلاعات رخ داد.");
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    if (!user) return;

    setDisplayName(user.displayName);
    setEmail(user.email);

    setError("");
    setSuccess("");
    setEditing(false);
  }

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <p className="text-yellow-400">Loading profile...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="max-w-3xl">

      <div className="flex justify-between items-center mb-8">

        <div>
          <h2 className="text-4xl font-bold">
            Profile
          </h2>

          <p className="text-zinc-500 mt-2">
            Manage your APEX OS account
          </p>
        </div>

        {!editing && (
          <button
            onClick={() => {
              setError("");
              setSuccess("");
              setEditing(true);
            }}
            className="bg-yellow-400 text-black px-5 py-3 rounded-xl font-bold hover:bg-yellow-300 transition"
          >
            ✏ Edit Profile
          </button>
        )}

      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">

        <div className="flex items-center gap-5 mb-8">

          <div className="w-20 h-20 rounded-full bg-yellow-400 text-black flex items-center justify-center text-3xl font-bold">
            {user.displayName.charAt(0).toUpperCase()}
          </div>

          <div>
            <h3 className="text-2xl font-bold">
              {user.displayName}
            </h3>

            <p className="text-zinc-500">
              APEX OS User
            </p>
          </div>

        </div>

        {error && (
          <div className="mb-4 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 bg-green-500/10 border border-green-500/30 text-green-400 rounded-xl p-4">
            {success}
          </div>
        )}

        <div className="space-y-4">

          {/* Display Name */}

          <div className="bg-zinc-950 rounded-xl p-4">

            <p className="text-zinc-500 text-sm mb-2">
              Display Name
            </p>

            {editing ? (
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 outline-none focus:border-yellow-400"
              />
            ) : (
              <p className="text-white font-semibold">
                {user.displayName}
              </p>
            )}

          </div>

          {/* Username */}

          <div className="bg-zinc-950 rounded-xl p-4">

            <p className="text-zinc-500 text-sm">
              Username
            </p>

            <p className="text-white font-semibold mt-1">
              {user.username}
            </p>

          </div>

          {/* Email */}

          <div className="bg-zinc-950 rounded-xl p-4">

            <p className="text-zinc-500 text-sm mb-2">
              Email
            </p>

            {editing ? (
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 outline-none focus:border-yellow-400"
              />
            ) : (
              <p className="text-white font-semibold">
                {user.email}
              </p>
            )}

          </div>

          {/* User ID */}

          <div className="bg-zinc-950 rounded-xl p-4">

            <p className="text-zinc-500 text-sm">
              User ID
            </p>

            <p className="text-zinc-400 text-sm mt-1 break-all">
              {user.id}
            </p>

          </div>

        </div>

        {editing && (
          <div className="flex gap-3 mt-6">

            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-yellow-400 hover:bg-yellow-300 disabled:opacity-50 text-black px-6 py-3 rounded-xl font-bold"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              onClick={handleCancel}
              disabled={saving}
              className="bg-zinc-800 hover:bg-zinc-700 px-6 py-3 rounded-xl"
            >
              Cancel
            </button>

          </div>
        )}

      </div>

    </div>
  );
}