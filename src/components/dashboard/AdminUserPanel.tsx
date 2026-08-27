"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AdminUser = {
  id: string;
  email: string | null;
  referral_code: string | null;
  is_admin: boolean;
  subscription_tier: string;
  created_at: string;
  last_active_at: string | null;
  trust_status: string;
  trust_block_reason: string | null;
  github_username: string | null;
  signup_ip: string | null;
  included_credits: number;
};

type ListMode = "all" | "admins" | "search";

function trustBadge(status: string): string {
  if (status === "trusted") return "Trusted";
  if (status === "blocked") return "Blocked";
  return "Pending";
}

export function AdminUserPanel() {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [mode, setMode] = useState<ListMode>("all");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadUsers = useCallback(async (opts?: { q?: string; adminsOnly?: boolean }) => {
    setError(null);
    setSearching(true);
    try {
      const params = new URLSearchParams();
      if (opts?.q?.trim()) params.set("q", opts.q.trim());
      else if (opts?.adminsOnly) params.set("admins", "1");

      const qs = params.toString();
      const res = await fetch(`/api/admin/users${qs ? `?${qs}` : ""}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to load users");
        return;
      }
      setUsers(data.users ?? []);
      if (opts?.q?.trim()) setMode("search");
      else if (opts?.adminsOnly) setMode("admins");
      else setMode("all");
    } catch {
      setError("Failed to load users");
    } finally {
      setSearching(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function toggleAdmin(user: AdminUser) {
    setUpdatingId(user.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAdmin: !user.is_admin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Update failed");
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, ...data.user } : u)),
      );
      if (mode === "admins" && !data.user.is_admin) {
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
      }
    } catch {
      setError("Update failed");
    } finally {
      setUpdatingId(null);
    }
  }

  async function unblockUser(user: AdminUser) {
    setUpdatingId(user.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/fraud/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unblock" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unblock failed");
        return;
      }
      setUsers((prev) =>
        prev.map((u) =>
          u.id === user.id
            ? {
                ...u,
                trust_status: "trusted",
                trust_block_reason: null,
                included_credits: data.profile?.included_credits ?? u.included_credits,
              }
            : u,
        ),
      );
    } catch {
      setError("Unblock failed");
    } finally {
      setUpdatingId(null);
    }
  }

  const heading =
    mode === "search"
      ? "Results"
      : mode === "admins"
        ? "Current admins"
        : "All users";

  return (
    <div className="mt-8 space-y-6">
      <section className="border border-border bg-card p-6">
        <h2 className="font-semibold">Look up users</h2>
        <p className="mt-1 text-sm text-muted">
          Search by email, referral code (FK-…), or user UUID. Default list shows
          the 100 most recent accounts.
        </p>
        <form
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            void loadUsers({ q: query });
          }}
        >
          <div className="flex-1">
            <Label htmlFor="user-search">Search</Label>
            <Input
              id="user-search"
              placeholder="email@example.com or FK-ABC12345"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="mt-1.5"
            />
          </div>
          <Button type="submit" disabled={searching}>
            {searching ? "Searching…" : "Search"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={searching}
            onClick={() => {
              setQuery("");
              void loadUsers();
            }}
          >
            Show all
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={searching}
            onClick={() => {
              setQuery("");
              void loadUsers({ adminsOnly: true });
            }}
          >
            Admins only
          </Button>
        </form>
      </section>

      {error ? (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400">
          {error}
        </p>
      ) : null}

      <section className="border border-border bg-card p-6">
        <h2 className="font-semibold">{heading}</h2>
        {loading ? (
          <p className="mt-4 text-sm text-muted">Loading…</p>
        ) : users.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No users found.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[800px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 pr-4 font-medium">Email</th>
                  <th className="py-2 pr-4 font-medium">Trust</th>
                  <th className="py-2 pr-4 font-medium">Referral</th>
                  <th className="py-2 pr-4 font-medium">Tier</th>
                  <th className="py-2 pr-4 font-medium">Admin</th>
                  <th className="py-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-border/50">
                    <td className="py-3 pr-4">
                      <p>{user.email ?? user.github_username ?? "-"}</p>
                      <p className="font-mono text-xs text-muted">{user.id}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <p
                        className={
                          user.trust_status === "blocked"
                            ? "text-red-400"
                            : user.trust_status === "trusted"
                              ? "text-green-500"
                              : "text-muted"
                        }
                      >
                        {trustBadge(user.trust_status)}
                      </p>
                      {user.trust_block_reason ? (
                        <p className="text-xs text-muted">
                          {user.trust_block_reason.replace(/_/g, " ")}
                        </p>
                      ) : null}
                      {user.trust_status === "blocked" ? (
                        <Link
                          href="/dashboard/admin/fraud"
                          className="text-xs text-accent hover:underline"
                        >
                          View in fraud log →
                        </Link>
                      ) : null}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs">
                      {user.referral_code ?? "-"}
                    </td>
                    <td className="py-3 pr-4">{user.subscription_tier}</td>
                    <td className="py-3 pr-4">
                      {user.is_admin ? (
                        <span className="text-green-500">Yes</span>
                      ) : (
                        <span className="text-muted">No</span>
                      )}
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant={user.is_admin ? "outline" : "default"}
                          disabled={updatingId === user.id}
                          onClick={() => void toggleAdmin(user)}
                        >
                          {updatingId === user.id
                            ? "Saving…"
                            : user.is_admin
                              ? "Revoke admin"
                              : "Grant admin"}
                        </Button>
                        {user.trust_status === "blocked" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={updatingId === user.id}
                            onClick={() => void unblockUser(user)}
                          >
                            Unblock
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
