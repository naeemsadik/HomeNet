import { RequirePermission } from "@/components/RequirePermission";
import { ContentStudioScreen } from "@/features/content/screens/ContentStudioScreen";

export default function AdminContentNewRoute() {
  return (
    <RequirePermission keepOnSessionEnd permission="manage_content">
      <ContentStudioScreen id={null} />
    </RequirePermission>
  );
}
