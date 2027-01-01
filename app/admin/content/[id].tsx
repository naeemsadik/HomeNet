import { useLocalSearchParams } from "expo-router";
import { RequirePermission } from "@/components/RequirePermission";
import { ContentStudioScreen } from "@/features/content/screens/ContentStudioScreen";

export default function AdminContentEditRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const key = String(id || "");
  return (
    <RequirePermission permission="manage_content">
      <ContentStudioScreen id={key} key={key} />
    </RequirePermission>
  );
}
