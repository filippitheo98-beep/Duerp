import { ModuleCrudPage } from "@/components/ModuleCrudPage";

export default function ManagedDocumentsPage() {
  return <ModuleCrudPage title="Gestion documentaire" feature="document_management" queryKey="/api/modules/managed-documents" />;
}

