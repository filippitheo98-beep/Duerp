import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, FileText, Calendar, AlertTriangle, Clock, CheckCircle, Library, RefreshCw } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getQueryFn } from "@/lib/queryClient";
import { useFeatures } from "@/hooks/useFeatures";
import { QhseShell } from "@/components/QhseShell";

interface RecentActivity {
  id: string;
  type: "document_created" | "document_updated" | "action_completed" | "comment_added";
  title: string;
  description: string;
  timestamp: string;
  priority?: "high" | "medium" | "low";
}

export default function Home() {
  const { user, isLoading } = useAuth();
  const { hasFeature } = useFeatures();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!user,
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ["/api/dashboard/activity"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!user,
  });

  const { data: expiringDocuments, isLoading: expiringLoading } = useQuery({
    queryKey: ["/api/documents/expiring"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#09101c]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <QhseShell title="Dashboard QHSE" subtitle="Vue globale DUERP, PAPRIPACT et modules opérationnels.">
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold mb-4">Actions rapides</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            {[
              { href: "/duerp-start", icon: Plus, title: "Nouveau DUERP", cta: "Créer" },
              { href: "/documents", icon: FileText, title: "Mes DUERP", cta: "Ouvrir" },
              { href: "/revisions", icon: RefreshCw, title: "Révisions", cta: "Suivre" },
              { href: "/risk-library", icon: Library, title: "Bibliothèque", cta: "Consulter" },
              ...(hasFeature("incident_management")
                ? [{ href: "/incidents", icon: AlertTriangle, title: "Incidents", cta: "Gérer" }]
                : []),
            ].map((item) => (
              <Card key={item.title} className="bg-[#162235] border-[#274166]">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2 text-[#dde6f0]">
                    <item.icon className="h-4 w-4 text-blue-300" />
                    <CardTitle className="text-sm">{item.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <Link href={item.href}>
                    <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-500">
                      {item.cta}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {statsLoading
            ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 bg-[#1c2d42]" />)
            : [
                { label: "Documents DUERP", value: stats?.totalDocuments || 0, icon: FileText },
                { label: "Actions en cours", value: stats?.pendingActions || 0, icon: Clock },
                { label: "Actions terminées", value: stats?.completedActions || 0, icon: CheckCircle },
                { label: "Révisions proches", value: stats?.expiringSoon || 0, icon: Calendar },
              ].map((kpi) => (
                <Card key={kpi.label} className="bg-[#162235] border-[#274166]">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <div className="text-xs uppercase tracking-widest text-[#8fa8c0]">{kpi.label}</div>
                      <div className="text-3xl font-bold mt-1">{kpi.value}</div>
                    </div>
                    <kpi.icon className="h-8 w-8 text-blue-300/70" />
                  </CardContent>
                </Card>
              ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Card className="bg-[#162235] border-[#274166]">
            <CardHeader>
              <CardTitle className="text-base">Alertes importantes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {expiringLoading ? (
                <Skeleton className="h-10 bg-[#1c2d42]" />
              ) : expiringDocuments?.length > 0 ? (
                expiringDocuments.map((doc: any) => (
                  <Alert key={doc.id} className="border-orange-500/30 bg-orange-500/10 text-orange-100">
                    <AlertTriangle className="h-4 w-4 text-orange-300" />
                    <AlertDescription>
                      DUERP <strong>{doc.companyName}</strong> - révision le{" "}
                      {new Date(doc.nextReviewDate).toLocaleDateString("fr-FR")}
                    </AlertDescription>
                  </Alert>
                ))
              ) : (
                <p className="text-sm text-[#8fa8c0]">Aucune alerte importante.</p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-[#162235] border-[#274166]">
            <CardHeader>
              <CardTitle className="text-base">Activité récente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {activityLoading ? (
                <Skeleton className="h-10 bg-[#1c2d42]" />
              ) : recentActivity?.length > 0 ? (
                recentActivity.slice(0, 6).map((activity: RecentActivity) => (
                  <div key={activity.id} className="flex items-start justify-between border-b border-[#274166] pb-2">
                    <div>
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-[#8fa8c0]">{activity.description}</p>
                    </div>
                    {activity.priority ? <Badge variant="secondary">{activity.priority}</Badge> : null}
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#8fa8c0]">Aucune activité récente.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </QhseShell>
  );
}