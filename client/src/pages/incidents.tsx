import { ModuleCrudPage } from "@/components/ModuleCrudPage";

export default function IncidentsPage() {
  return <ModuleCrudPage title="Incidents / Accidents" feature="incident_management" queryKey="/api/modules/incidents" />;
}

