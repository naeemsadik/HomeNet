import { RequirePermission } from "@/components/RequirePermission";
import { ContentStudioScreen } from "@/features/content/screens/ContentStudioScreen";

export default function AdminContentNewRoute() {
  return (
    <RequirePermission permission="manage_content">
      <ContentStudioScreen id={null} />
    </RequirePermission>
  );
}
