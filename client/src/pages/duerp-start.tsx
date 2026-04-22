import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Rocket, Wrench, ArrowRightLeft } from "lucide-react";
import { QhseShell } from "@/components/QhseShell";

export default function DuerpStart() {
  const [, navigate] = useLocation();
  return (
    <QhseShell
      title="Générateur DUERP"
      subtitle="Choisis ton mode de production DUERP : rapide automatique ou expert manuel."
      rightSlot={<Button size="sm" variant="outline" onClick={() => navigate("/documents")} className="border-[#274166] bg-[#162235]">Mes DUERP</Button>}
    >
      <div className="max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Nouveau DUERP</h1>
          <p className="text-[#8fa8c0]">Tu peux basculer entre automatique et manuel à tout moment sans perdre tes données.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-[#162235] border-[#274166]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Rocket className="h-5 w-5" /> Mode automatique</CardTitle>
              <CardDescription>Génération guidée des unités, risques, cotation et mesures.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full bg-blue-600 hover:bg-blue-500" onClick={() => navigate("/duerp-generator?mode=auto")}>Démarrer en automatique</Button>
            </CardContent>
          </Card>
          <Card className="bg-[#162235] border-[#274166]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Wrench className="h-5 w-5" /> Mode manuel</CardTitle>
              <CardDescription>Saisie experte complète des lieux, unités, risques et actions.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full border-[#274166] bg-[#111e2e]" onClick={() => navigate("/duerp-generator?mode=manual")}>Démarrer en manuel</Button>
            </CardContent>
          </Card>
        </div>
        <Card className="bg-[#111e2e] border-[#274166]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ArrowRightLeft className="h-5 w-5" /> Bascule intelligente de mode</CardTitle>
            <CardDescription>Quand tu passes en mode auto depuis le manuel, tu choisis : compléter les manques ou recevoir des suggestions non appliquées.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </QhseShell>
  );
}

