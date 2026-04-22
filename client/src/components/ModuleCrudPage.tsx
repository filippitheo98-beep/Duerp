import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest, getQueryFn } from "@/lib/queryClient";
import { useFeatures } from "@/hooks/useFeatures";
import type { FeatureKey } from "@shared/schema";

interface ModuleCrudPageProps {
  title: string;
  feature: FeatureKey;
  queryKey: string;
}

export function ModuleCrudPage({ title, feature, queryKey }: ModuleCrudPageProps) {
  const queryClient = useQueryClient();
  const { hasFeature, isLoading: featuresLoading } = useFeatures();
  const [titleInput, setTitleInput] = useState("");

  const { data: rows = [] } = useQuery<any[]>({
    queryKey: [queryKey],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !featuresLoading && hasFeature(feature),
  });

  const createMutation = useMutation({
    mutationFn: async () =>
      apiRequest(queryKey, {
        method: "POST",
        body: JSON.stringify({ title: titleInput.trim() }),
      }),
    onSuccess: () => {
      setTitleInput("");
      queryClient.invalidateQueries({ queryKey: [queryKey] });
    },
  });

  if (featuresLoading) {
    return <div className="min-h-screen bg-background"><Header /></div>;
  }

  if (!hasFeature(feature)) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card>
            <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
            <CardContent>Module non disponible dans votre offre actuelle.</CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
        <Card>
          <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
          <CardContent className="flex gap-2">
            <Input value={titleInput} onChange={(e) => setTitleInput(e.target.value)} placeholder="Titre" />
            <Button onClick={() => createMutation.mutate()} disabled={!titleInput.trim()}>Ajouter</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Liste</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {rows.length === 0 ? <p className="text-sm text-muted-foreground">Aucune donnée.</p> : rows.map((r: any) => (
              <div key={r.id} className="p-2 border rounded">{r.title || `#${r.id}`}</div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

