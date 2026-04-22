import type { Express } from "express";
import { and, desc, eq } from "drizzle-orm";
import { db } from "../db";
import { regulatoryItems, users } from "../schemaDialect";
import { isAuthenticated } from "../replitAuth";
import { requireFeature } from "../middleware/requireFeature";

async function getCompanyId(userId: number): Promise<number | null> {
  const rows = await db.select({ companyId: users.companyId }).from(users).where(eq(users.id, userId)).limit(1);
  const c = Number(rows[0]?.companyId);
  return Number.isFinite(c) ? c : null;
}

export function registerRegulatoryRoutes(app: Express) {
  app.get("/api/modules/regulatory", isAuthenticated, requireFeature("regulatory_watch"), async (req: any, res) => {
    const userId = Number(req.user?.id);
    const companyId = await getCompanyId(userId);
    if (!companyId) return res.json([]);
    const rows = await db
      .select()
      .from(regulatoryItems)
      .where(eq(regulatoryItems.companyId, companyId))
      .orderBy(desc(regulatoryItems.createdAt));
    res.json(rows);
  });

  app.post("/api/modules/regulatory", isAuthenticated, requireFeature("regulatory_watch"), async (req: any, res) => {
    const userId = Number(req.user?.id);
    const companyId = await getCompanyId(userId);
    if (!companyId) return res.status(400).json({ message: "Aucune entreprise rattachée" });
    const [row] = await db.insert(regulatoryItems).values({
      companyId,
      title: String(req.body?.title || "Exigence réglementaire"),
      reference: req.body?.reference ? String(req.body.reference) : null,
      category: req.body?.category ? String(req.body.category) : "general",
      status: req.body?.status ? String(req.body.status) : "to_review",
      dueDate: req.body?.dueDate ? new Date(String(req.body.dueDate)) : null,
      notes: req.body?.notes ? String(req.body.notes) : null,
    }).returning();
    res.json(row);
  });
}

