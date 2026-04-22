import { ModuleCrudPage } from "@/components/ModuleCrudPage";

export default function RegulatoryPage() {
  return <ModuleCrudPage title="Veille réglementaire" feature="regulatory_watch" queryKey="/api/modules/regulatory" />;
}

