import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest, getQueryFn } from "@/lib/queryClient";
import { useFeatures } from "@/hooks/useFeatures";
import type { FeatureKey } from "@shared/schema";
import { QhseShell } from "./QhseShell";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";

interface ModuleCrudPageProps {
  title: string;
  feature: FeatureKey;
  queryKey: string;
}

export function ModuleCrudPage({ title, feature, queryKey }: ModuleCrudPageProps) {
  const queryClient = useQueryClient();
  const { hasFeature, isLoading: featuresLoading } = useFeatures();
  const [titleInput, setTitleInput] = useState("");
  const [descriptionInput, setDescriptionInput] = useState("");
  const [statusInput, setStatusInput] = useState("open");

  const { data: rows = [] } = useQuery<any[]>({
    queryKey: [queryKey],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !featuresLoading && hasFeature(feature),
  });

  const createMutation = useMutation({
    mutationFn: async () =>
      apiRequest(queryKey, {
        method: "POST",
        body: JSON.stringify({
          title: titleInput.trim(),
          description: descriptionInput.trim() || undefined,
          status: statusInput,
        }),
      }),
    onSuccess: () => {
      setTitleInput("");
      setDescriptionInput("");
      queryClient.invalidateQueries({ queryKey: [queryKey] });
    },
  });

  if (featuresLoading) {
    return <div className="min-h-screen bg-[#09101c]" />;
  }

  if (!hasFeature(feature)) {
    return (
      <QhseShell title={title} subtitle="Module optionnel selon votre offre.">
        <div className="max-w-4xl">
          <Card>
            <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
            <CardContent>Module non disponible dans votre offre actuelle.</CardContent>
          </Card>
        </div>
      </QhseShell>
    );
  }

  return (
    <QhseShell title={title} subtitle="Gestion opérationnelle QHSE - suivi terrain et conformité.">
      <div className="max-w-5xl space-y-4">
        <Card className="bg-[#162235] border-[#274166]">
          <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
          <CardContent className="grid gap-2 md:grid-cols-4">
            <Input className="md:col-span-2 bg-[#111e2e] border-[#274166]" value={titleInput} onChange={(e) => setTitleInput(e.target.value)} placeholder="Titre" />
            <Input className="bg-[#111e2e] border-[#274166]" value={statusInput} onChange={(e) => setStatusInput(e.target.value)} placeholder="Statut" />
            <Button onClick={() => createMutation.mutate()} disabled={!titleInput.trim()} className="bg-blue-600 hover:bg-blue-500">Ajouter</Button>
            <Textarea className="md:col-span-4 bg-[#111e2e] border-[#274166]" value={descriptionInput} onChange={(e) => setDescriptionInput(e.target.value)} placeholder="Description / notes" />
          </CardContent>
        </Card>
        <Card className="bg-[#162235] border-[#274166]">
          <CardHeader><CardTitle>Liste</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {rows.length === 0 ? <p className="text-sm text-muted-foreground">Aucune donnée.</p> : rows.map((r: any) => (
              <div key={r.id} className="p-3 border border-[#274166] rounded bg-[#111e2e] flex items-start justify-between gap-3">
                <div>
                  <div className="font-medium">{r.title || `#${r.id}`}</div>
                  <div className="text-xs text-[#8fa8c0]">{r.description || r.scope || r.notes || "Sans description"}</div>
                </div>
                <Badge variant="secondary">{r.status || "open"}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </QhseShell>
  );
}

