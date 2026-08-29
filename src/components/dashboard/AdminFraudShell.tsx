"use client";

import { FraudKpiGrid } from "@/components/dashboard/FraudKpiGrid";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EMPTY_FRAUD_SUMMARY } from "@/lib/dashboard/fraud-placeholders";

export function AdminFraudShell({ pending = true }: { pending?: boolean }) {
  return (
    <div className="mt-8 space-y-6">
      <section className="border border-border bg-card p-6">
        <p className="text-sm text-muted">
          Signups blocked from receiving free credits. Review signals and unblock
          false positives.
        </p>

        <FraudKpiGrid summary={EMPTY_FRAUD_SUMMARY} pending={pending} />

        <form
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="flex-1">
            <Label htmlFor="fraud-search">Search</Label>
            <Input
              id="fraud-search"
              placeholder="email, GitHub username, IP, or UUID"
              disabled={pending}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="fraud-since">Period</Label>
            <select
              id="fraud-since"
              disabled={pending}
              defaultValue="7d"
              className="mt-1.5 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="24h">Last 24 hours</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
            </select>
          </div>
          <Button type="submit" disabled={pending}>
            Loading…
          </Button>
        </form>
      </section>

      <section className="border border-border bg-card p-6">
        <h3 className="font-semibold">
          Blocked signups (
          <AnimatedNumber value={0} pending={pending} />)
        </h3>
        <div className="relative mt-4 min-h-[200px] overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-2 pr-4 font-medium">Blocked at</th>
                <th className="py-2 pr-4 font-medium">Account</th>
                <th className="py-2 pr-4 font-medium">Reason</th>
                <th className="py-2 pr-4 font-medium">Signals</th>
                <th className="py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody />
          </table>
        </div>
      </section>
    </div>
  );
}
