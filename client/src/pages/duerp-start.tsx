import { useLocation } from "wouter";
import { Header } from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Rocket, Wrench } from "lucide-react";

export default function DuerpStart() {
  const [, navigate] = useLocation();
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Nouveau DUERP</h1>
          <p className="text-muted-foreground">Choisissez votre mode de travail. Vous pourrez basculer à tout moment.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Rocket className="h-5 w-5" /> Mode automatique</CardTitle>
              <CardDescription>Génération guidée des unités, risques, cotation et mesures.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={() => navigate("/duerp-generator?mode=auto")}>Démarrer en automatique</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Wrench className="h-5 w-5" /> Mode manuel</CardTitle>
              <CardDescription>Saisie experte complète des lieux, unités, risques et actions.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" onClick={() => navigate("/duerp-generator?mode=manual")}>Démarrer en manuel</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

