"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AdminUsersShell } from "@/components/dashboard/AdminUsersShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AdminUser = {
  id: string;
  email: string | null;
  referral_code: string | null;
  is_admin: boolean;
  account_type: string;
  credit_balance: number;
  free_credits_remaining: number;
  created_at: string;
  last_active_at: string | null;
  trust_status: string;
  trust_block_reason: string | null;
  github_username: string | null;
  signup_ip: string | null;
};

type EvidenceDetail = {
  evidence: {
    plan: string;
    status: string;
    packsUsedPeriod: number;
    packsPerMonth: number;
    packsRemaining: number;
    periodEnd: string | null;
  } | null;
  packs: Array<{
    id: string;
    status: string;
    url: string;
    createdAt: string;
    creditsCharged: number;
  }>;
};

function trustBadge(status: string): string {
  if (status === "trusted") return "Trusted";
  if (status === "blocked") return "Blocked";
  return "Pending";
}

function userMatchesQuery(user: AdminUser, query: string): boolean {
  const haystack = [
    user.email,
    user.referral_code,
    user.id,
    user.github_username,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(query);
}

export function AdminUserPanel() {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [adminsOnly, setAdminsOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [evidenceUserId, setEvidenceUserId] = useState<string | null>(null);
  const [evidenceDetail, setEvidenceDetail] = useState<EvidenceDetail | null>(
    null,
  );
  const [evidenceLoading, setEvidenceLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to load users");
        return;
      }
      setUsers(data.users ?? []);
    } catch {
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((user) => {
      if (adminsOnly && !user.is_admin) return false;
      if (!q) return true;
      return userMatchesQuery(user, q);
    });
  }, [users, query, adminsOnly]);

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
                free_credits_remaining:
                  data.profile?.free_credits_remaining ?? u.free_credits_remaining,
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

  async function loadEvidence(user: AdminUser) {
    setEvidenceUserId(user.id);
    setEvidenceLoading(true);
    setEvidenceDetail(null);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/evidence`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to load Evidence detail");
        return;
      }
      setEvidenceDetail(data as EvidenceDetail);
    } catch {
      setError("Failed to load Evidence detail");
    } finally {
      setEvidenceLoading(false);
    }
  }

  const heading = adminsOnly ? "Current admins" : "All users";

  if (loading) {
    return (
      <>
        {error ? (
          <p className="mt-8 rounded-lg border border-error/30 bg-error/10 px-4 py-2 text-sm text-error">
            {error}
          </p>
        ) : null}
        <AdminUsersShell heading={heading} pending />
      </>
    );
  }

  return (
    <div className="mt-8">
      <section className="border border-border bg-card p-6">
        <h2 className="font-semibold">{heading}</h2>
        <p className="mt-1 text-sm text-muted">
          Filter by email, referral code (FK-…), or user UUID. Showing the 100
          most recent accounts.
        </p>
        <form
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="flex-1">
            <Label htmlFor="user-search">Search</Label>
            <Input
              id="user-search"
              placeholder="email@example.com or FK-ABC12345"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="mt-1.5"
              autoComplete="off"
            />
          </div>
          <Button
            type="button"
            variant={adminsOnly ? "default" : "outline"}
            aria-pressed={adminsOnly}
            onClick={() => setAdminsOnly((on) => !on)}
          >
            Admins only
          </Button>
        </form>

        {error ? (
          <p className="mt-4 rounded-lg border border-error/30 bg-error/10 px-4 py-2 text-sm text-error">
            {error}
          </p>
        ) : null}

        {filteredUsers.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No users found.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[800px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 pr-4 font-medium">Email</th>
                  <th className="py-2 pr-4 font-medium">Trust</th>
                  <th className="py-2 pr-4 font-medium">Referral</th>
                  <th className="py-2 pr-4 font-medium">Account</th>
                  <th className="py-2 pr-4 font-medium">Balance</th>
                  <th className="py-2 pr-4 font-medium">Admin</th>
                  <th className="py-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-border/50">
                    <td className="py-3 pr-4">
                      <p>{user.email ?? user.github_username ?? "-"}</p>
                      <p className="font-mono text-xs text-muted">{user.id}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <p
                        className={
                          user.trust_status === "blocked"
                            ? "text-error"
                            : user.trust_status === "trusted"
                              ? "text-success"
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
                    <td className="py-3 pr-4 capitalize">{user.account_type}</td>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums">
                      {user.credit_balance + user.free_credits_remaining} cr
                    </td>
                    <td className="py-3 pr-4">
                      {user.is_admin ? (
                        <span className="text-success">Yes</span>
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
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={evidenceLoading && evidenceUserId === user.id}
                          onClick={() => void loadEvidence(user)}
                        >
                          Evidence
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {evidenceUserId ? (
          <div className="mt-6 border border-border bg-background p-4">
            <h3 className="font-medium">
              Evidence —{" "}
              <span className="font-mono text-xs text-muted">{evidenceUserId}</span>
            </h3>
            {evidenceLoading ? (
              <p className="mt-2 text-sm text-muted">Loading…</p>
            ) : evidenceDetail ? (
              <div className="mt-3 space-y-3 text-sm">
                {evidenceDetail.evidence ? (
                  <p>
                    Plan{" "}
                    <span className="capitalize font-medium">
                      {evidenceDetail.evidence.plan}
                    </span>{" "}
                    ({evidenceDetail.evidence.status}) ·{" "}
                    {evidenceDetail.evidence.packsUsedPeriod}/
                    {evidenceDetail.evidence.packsPerMonth} packs ·{" "}
                    {evidenceDetail.evidence.packsRemaining} remaining
                  </p>
                ) : (
                  <p className="text-muted">No Evidence subscription (PAYG).</p>
                )}
                {evidenceDetail.packs.length === 0 ? (
                  <p className="text-muted">No packs yet.</p>
                ) : (
                  <ul className="space-y-1">
                    {evidenceDetail.packs.map((p) => (
                      <li key={p.id} className="font-mono text-xs">
                        {p.id} · {p.status} ·{" "}
                        {p.creditsCharged === 0
                          ? "included"
                          : `${p.creditsCharged}cr`}{" "}
                        · {p.url.slice(0, 48)}
                        {p.url.length > 48 ? "…" : ""}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}
