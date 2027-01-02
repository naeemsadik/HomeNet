import { RequirePermission } from "@/components/RequirePermission";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { ContentListScreen } from "@/features/content/screens/ContentListScreen";

export default function AdminContentRoute() {
  return (
    <RequirePermission permission="manage_content">
      <AdminShell activeTab="content">
        <ContentListScreen />
      </AdminShell>
    </RequirePermission>
  );
}
