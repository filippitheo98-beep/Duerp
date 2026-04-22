import type { Express } from "express";
import { and, desc, eq } from "drizzle-orm";
import { db } from "../db";
import { managedDocuments, users } from "../schemaDialect";
import { isAuthenticated } from "../replitAuth";
import { requireFeature } from "../middleware/requireFeature";

async function getCompanyId(userId: number): Promise<number | null> {
  const rows = await db.select({ companyId: users.companyId }).from(users).where(eq(users.id, userId)).limit(1);
  const c = Number(rows[0]?.companyId);
  return Number.isFinite(c) ? c : null;
}

export function registerManagedDocumentsRoutes(app: Express) {
  app.get("/api/modules/managed-documents", isAuthenticated, requireFeature("document_management"), async (req: any, res) => {
    const userId = Number(req.user?.id);
    const companyId = await getCompanyId(userId);
    if (!companyId) return res.json([]);
    const rows = await db
      .select()
      .from(managedDocuments)
      .where(eq(managedDocuments.companyId, companyId))
      .orderBy(desc(managedDocuments.createdAt));
    res.json(rows);
  });

  app.post("/api/modules/managed-documents", isAuthenticated, requireFeature("document_management"), async (req: any, res) => {
    const userId = Number(req.user?.id);
    const companyId = await getCompanyId(userId);
    if (!companyId) return res.status(400).json({ message: "Aucune entreprise rattachée" });
    const [row] = await db.insert(managedDocuments).values({
      companyId,
      title: String(req.body?.title || "Document"),
      documentType: req.body?.documentType ? String(req.body.documentType) : "procedure",
      version: req.body?.version ? String(req.body.version) : "1.0",
      status: req.body?.status ? String(req.body.status) : "draft",
      ownerId: userId,
      fileUrl: req.body?.fileUrl ? String(req.body.fileUrl) : null,
    }).returning();
    res.json(row);
  });

  app.put("/api/modules/managed-documents/:id", isAuthenticated, requireFeature("document_management"), async (req: any, res) => {
    const userId = Number(req.user?.id);
    const companyId = await getCompanyId(userId);
    const id = Number(req.params.id);
    if (!companyId) return res.status(400).json({ message: "Aucune entreprise rattachée" });
    await db.update(managedDocuments).set({
      title: req.body?.title ? String(req.body.title) : undefined,
      documentType: req.body?.documentType ? String(req.body.documentType) : undefined,
      version: req.body?.version ? String(req.body.version) : undefined,
      status: req.body?.status ? String(req.body.status) : undefined,
      fileUrl: req.body?.fileUrl != null ? String(req.body.fileUrl) : undefined,
      updatedAt: new Date(),
    }).where(and(eq(managedDocuments.id, id), eq(managedDocuments.companyId, companyId)));
    res.json({ ok: true });
  });
}

