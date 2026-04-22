import type { Express } from "express";
import { and, desc, eq } from "drizzle-orm";
import { db } from "../db";
import { incidents, users } from "../schemaDialect";
import { isAuthenticated } from "../replitAuth";
import { requireFeature } from "../middleware/requireFeature";

async function getCompanyId(userId: number): Promise<number | null> {
  const rows = await db.select({ companyId: users.companyId }).from(users).where(eq(users.id, userId)).limit(1);
  const c = Number(rows[0]?.companyId);
  return Number.isFinite(c) ? c : null;
}

export function registerIncidentRoutes(app: Express) {
  app.get("/api/modules/incidents", isAuthenticated, requireFeature("incident_management"), async (req: any, res) => {
    const userId = Number(req.user?.id);
    const companyId = await getCompanyId(userId);
    if (!companyId) return res.json([]);
    const rows = await db.select().from(incidents).where(eq(incidents.companyId, companyId)).orderBy(desc(incidents.createdAt));
    res.json(rows);
  });

  app.post("/api/modules/incidents", isAuthenticated, requireFeature("incident_management"), async (req: any, res) => {
    const userId = Number(req.user?.id);
    const companyId = await getCompanyId(userId);
    if (!companyId) return res.status(400).json({ message: "Aucune entreprise rattachée" });
    const [row] = await db.insert(incidents).values({
      companyId,
      title: String(req.body?.title || "Incident"),
      description: req.body?.description ? String(req.body.description) : null,
      severity: req.body?.severity ? String(req.body.severity) : "medium",
      status: req.body?.status ? String(req.body.status) : "open",
      occurredAt: req.body?.occurredAt ? new Date(String(req.body.occurredAt)) : null,
      reportedBy: userId,
    }).returning();
    res.json(row);
  });

  app.put("/api/modules/incidents/:id", isAuthenticated, requireFeature("incident_management"), async (req: any, res) => {
    const userId = Number(req.user?.id);
    const companyId = await getCompanyId(userId);
    if (!companyId) return res.status(400).json({ message: "Aucune entreprise rattachée" });
    const id = Number(req.params.id);
    await db.update(incidents).set({
      title: req.body?.title ? String(req.body.title) : undefined,
      description: req.body?.description != null ? String(req.body.description) : undefined,
      severity: req.body?.severity ? String(req.body.severity) : undefined,
      status: req.body?.status ? String(req.body.status) : undefined,
      occurredAt: req.body?.occurredAt ? new Date(String(req.body.occurredAt)) : undefined,
      updatedAt: new Date(),
    }).where(and(eq(incidents.id, id), eq(incidents.companyId, companyId)));
    res.json({ ok: true });
  });

  app.delete("/api/modules/incidents/:id", isAuthenticated, requireFeature("incident_management"), async (req: any, res) => {
    const userId = Number(req.user?.id);
    const companyId = await getCompanyId(userId);
    const id = Number(req.params.id);
    if (!companyId) return res.status(400).json({ message: "Aucune entreprise rattachée" });
    await db.delete(incidents).where(and(eq(incidents.id, id), eq(incidents.companyId, companyId)));
    res.json({ ok: true });
  });
}

