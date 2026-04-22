import type { Express } from "express";
import { and, desc, eq } from "drizzle-orm";
import { db } from "../db";
import { audits, users } from "../schemaDialect";
import { isAuthenticated } from "../replitAuth";
import { requireFeature } from "../middleware/requireFeature";

async function getCompanyId(userId: number): Promise<number | null> {
  const rows = await db.select({ companyId: users.companyId }).from(users).where(eq(users.id, userId)).limit(1);
  const c = Number(rows[0]?.companyId);
  return Number.isFinite(c) ? c : null;
}

export function registerAuditRoutes(app: Express) {
  app.get("/api/modules/audits", isAuthenticated, requireFeature("audits_inspections"), async (req: any, res) => {
    const userId = Number(req.user?.id);
    const companyId = await getCompanyId(userId);
    if (!companyId) return res.json([]);
    const rows = await db.select().from(audits).where(eq(audits.companyId, companyId)).orderBy(desc(audits.createdAt));
    res.json(rows);
  });

  app.post("/api/modules/audits", isAuthenticated, requireFeature("audits_inspections"), async (req: any, res) => {
    const userId = Number(req.user?.id);
    const companyId = await getCompanyId(userId);
    if (!companyId) return res.status(400).json({ message: "Aucune entreprise rattachée" });
    const [row] = await db.insert(audits).values({
      companyId,
      title: String(req.body?.title || "Audit"),
      scope: req.body?.scope ? String(req.body.scope) : null,
      status: req.body?.status ? String(req.body.status) : "planned",
      dueDate: req.body?.dueDate ? new Date(String(req.body.dueDate)) : null,
      auditorId: userId,
    }).returning();
    res.json(row);
  });

  app.put("/api/modules/audits/:id", isAuthenticated, requireFeature("audits_inspections"), async (req: any, res) => {
    const userId = Number(req.user?.id);
    const companyId = await getCompanyId(userId);
    const id = Number(req.params.id);
    if (!companyId) return res.status(400).json({ message: "Aucune entreprise rattachée" });
    await db.update(audits).set({
      title: req.body?.title ? String(req.body.title) : undefined,
      scope: req.body?.scope != null ? String(req.body.scope) : undefined,
      status: req.body?.status ? String(req.body.status) : undefined,
      dueDate: req.body?.dueDate ? new Date(String(req.body.dueDate)) : undefined,
      updatedAt: new Date(),
    }).where(and(eq(audits.id, id), eq(audits.companyId, companyId)));
    res.json({ ok: true });
  });

  app.delete("/api/modules/audits/:id", isAuthenticated, requireFeature("audits_inspections"), async (req: any, res) => {
    const userId = Number(req.user?.id);
    const companyId = await getCompanyId(userId);
    const id = Number(req.params.id);
    if (!companyId) return res.status(400).json({ message: "Aucune entreprise rattachée" });
    await db.delete(audits).where(and(eq(audits.id, id), eq(audits.companyId, companyId)));
    res.json({ ok: true });
  });
}

