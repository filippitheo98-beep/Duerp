import { ModuleCrudPage } from "@/components/ModuleCrudPage";

export default function AuditsPage() {
  return <ModuleCrudPage title="Audits & inspections" feature="audits_inspections" queryKey="/api/modules/audits" />;
}

