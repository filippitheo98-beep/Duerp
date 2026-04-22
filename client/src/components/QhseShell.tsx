import type { PropsWithChildren, ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  FileSpreadsheet,
  ClipboardList,
  AlertTriangle,
  ClipboardCheck,
  Scale,
  FolderKanban,
  Settings,
  Sparkles,
} from "lucide-react";
import { useFeatures } from "@/hooks/useFeatures";
import { Button } from "@/components/ui/button";

interface QhseShellProps extends PropsWithChildren {
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
}

export function QhseShell({ title, subtitle, rightSlot, children }: QhseShellProps) {
  const [location] = useLocation();
  const { hasFeature } = useFeatures();

  const nav = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard, enabled: true },
    { path: "/duerp-start", label: "DUERP", icon: FileSpreadsheet, enabled: true },
    { path: "/documents", label: "Plan d'action", icon: ClipboardList, enabled: hasFeature("action_tracking") },
    { path: "/incidents", label: "Incidents", icon: AlertTriangle, enabled: hasFeature("incident_management") },
    { path: "/audits", label: "Audits", icon: ClipboardCheck, enabled: hasFeature("audits_inspections") },
    { path: "/regulatory", label: "Veille", icon: Scale, enabled: hasFeature("regulatory_watch") },
    { path: "/managed-documents", label: "Documents", icon: FolderKanban, enabled: hasFeature("document_management") },
    { path: "/parametres", label: "Paramètres", icon: Settings, enabled: true },
  ];

  return (
    <div className="min-h-screen bg-[#09101c] text-[#dde6f0]">
      <div className="flex min-h-screen">
        <aside className="w-[78px] border-r border-[#1d3252] bg-[#0d1624] flex flex-col items-center py-4">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#2563eb] to-[#06b6d4] flex items-center justify-center font-bold shadow-lg shadow-blue-900/40">
            Q
          </div>
          <div className="mt-8 flex flex-col gap-2">
            {nav
              .filter((n) => n.enabled)
              .map((item) => {
                const Icon = item.icon;
                const active = location === item.path;
                return (
                  <Link key={item.path} href={item.path}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`h-10 w-10 rounded-xl border ${
                        active
                          ? "bg-blue-600/25 border-blue-400/40 text-blue-200"
                          : "bg-transparent border-transparent text-[#8fa8c0] hover:bg-[#1c2d42] hover:border-[#274166]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </Button>
                  </Link>
                );
              })}
          </div>
          <div className="mt-auto rounded-lg border border-blue-500/30 bg-blue-500/10 px-2 py-1 text-[10px] font-semibold text-blue-200">
            QHSE
          </div>
        </aside>

        <main className="flex-1 min-w-0">
          <header className="h-14 border-b border-[#1d3252] bg-[#0d1624] px-6 flex items-center justify-between sticky top-0 z-20">
            <div>
              <div className="text-xs uppercase tracking-widest text-[#566882]">plateforme qhse</div>
              <div className="font-semibold text-sm">{title}</div>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
                <Sparkles className="h-3 w-3" />
                Mode modulaire
              </div>
              {rightSlot}
            </div>
          </header>
          <section className="p-6">
            {subtitle ? <p className="mb-4 text-sm text-[#8fa8c0]">{subtitle}</p> : null}
            {children}
          </section>
        </main>
      </div>
    </div>
  );
}

