import { EvidenceAdminPanel } from "@/components/dashboard/EvidenceAdminPanel";

export default function AdminEvidencePage() {
  return (
    <div>
      <p className="mb-6 text-sm text-muted">
        Evidence Pack monetization and reliability signals.
      </p>
      <EvidenceAdminPanel />
    </div>
  );
}
