import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";

export default function AdminSettingsPage() {
  return (
    <>
      <PageHeader
        title="Platform settings"
        description="Platform-wide configuration will be added after the core tenant model is in place."
      />
      <EmptyState
        title="No platform settings yet"
        description="This page is reserved for future administrative configuration. No placeholder settings are stored."
      />
    </>
  );
}
