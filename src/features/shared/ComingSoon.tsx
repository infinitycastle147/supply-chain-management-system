import { PageHeader } from "@/components/patterns/page-header";
import { EmptyState } from "@/components/patterns/empty-state";
import { Construction } from "lucide-react";

// Placeholder for role pages not yet built — see FRONTEND_TASKS.md for
// the build order (Admin, then WManager+Supplier, then Delivery Man,
// then Customer). Each gets replaced as its phase lands.
export function ComingSoon({ title }: { title: string }) {
  return (
    <div>
      <PageHeader title={title} />
      <EmptyState
        icon={Construction}
        title="Coming soon"
        description="This screen hasn't been built yet in the new console."
      />
    </div>
  );
}
