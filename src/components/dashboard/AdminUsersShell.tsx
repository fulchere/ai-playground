"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const SKELETON_ROWS = 6;

function SkeletonRow() {
  return (
    <tr className="border-b border-border/50">
      <td className="py-3 pr-4">
        <div className="h-4 w-32 animate-pulse rounded bg-border/60" />
        <div className="mt-1.5 h-3 w-48 animate-pulse rounded bg-border/40" />
      </td>
      <td className="py-3 pr-4">
        <div className="h-4 w-16 animate-pulse rounded bg-border/60" />
      </td>
      <td className="py-3 pr-4">
        <div className="h-4 w-20 animate-pulse rounded bg-border/60" />
      </td>
      <td className="py-3 pr-4">
        <div className="h-4 w-12 animate-pulse rounded bg-border/60" />
      </td>
      <td className="py-3 pr-4">
        <div className="h-4 w-8 animate-pulse rounded bg-border/60" />
      </td>
      <td className="py-3">
        <div className="h-8 w-24 animate-pulse rounded bg-border/60" />
      </td>
    </tr>
  );
}

export function AdminUsersShell({
  heading = "All users",
  pending = true,
}: {
  heading?: string;
  pending?: boolean;
}) {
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
              disabled={pending}
              className="mt-1.5"
              autoComplete="off"
            />
          </div>
          <Button type="button" variant="outline" disabled={pending}>
            Admins only
          </Button>
        </form>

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
              {pending
                ? Array.from({ length: SKELETON_ROWS }, (_, i) => (
                    <SkeletonRow key={i} />
                  ))
                : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
