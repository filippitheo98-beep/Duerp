import type { Express } from "express";
import { and, eq } from "drizzle-orm";
import { db } from "../db";
import { isAuthenticated } from "../replitAuth";
import { FEATURE_KEYS, type FeatureKey } from "@shared/schema";
import {
  companies,
  users,
  companyFeatureOverrides,
  userFeatureOverrides,
} from "../schemaDialect";
import { getCompanyIdForUser, getResolvedFeaturesForUser, subscribeCompanyToPlan } from "../services/featureAccess";

function parseFeature(key: unknown): FeatureKey | null {
  return FEATURE_KEYS.includes(key as FeatureKey) ? (key as FeatureKey) : null;
}

export function registerFeatureRoutes(app: Express) {
  app.get("/api/features/me", isAuthenticated, async (req: any, res) => {
    const userId = Number(req?.user?.id);
    if (!Number.isFinite(userId)) return res.status(401).json({ message: "Non authentifié" });
    const features = await getResolvedFeaturesForUser(userId);
    res.json({ features });
  });

  app.get("/api/features/available", isAuthenticated, (_req, res) => {
    res.json({ featureKeys: FEATURE_KEYS });
  });

  app.post("/api/billing/company-plan", isAuthenticated, async (req: any, res) => {
    const userId = Number(req?.user?.id);
    if (!Number.isFinite(userId)) return res.status(401).json({ message: "Non authentifié" });
    const roleRows = await db.select({ role: users.role, companyId: users.companyId }).from(users).where(eq(users.id, userId)).limit(1);
    const role = String(roleRows[0]?.role || "user");
    const companyId = Number(roleRows[0]?.companyId);
    if (!Number.isFinite(companyId)) return res.status(400).json({ message: "Aucune entreprise rattachée" });
    if (!(role === "admin" || role === "owner")) return res.status(403).json({ message: "Accès réservé admin" });

    const planCode = String(req.body?.planCode || "").toUpperCase();
    if (!["BASIC", "PRO", "PREMIUM"].includes(planCode)) {
      return res.status(400).json({ message: "planCode invalide" });
    }
    await subscribeCompanyToPlan(companyId, planCode as "BASIC" | "PRO" | "PREMIUM");
    const features = await getResolvedFeaturesForUser(userId);
    res.json({ ok: true, planCode, features });
  });

  app.post("/api/features/company-override", isAuthenticated, async (req: any, res) => {
    const userId = Number(req?.user?.id);
    if (!Number.isFinite(userId)) return res.status(401).json({ message: "Non authentifié" });
    const roleRows = await db.select({ role: users.role }).from(users).where(eq(users.id, userId)).limit(1);
    const role = String(roleRows[0]?.role || "user");
    if (!(role === "admin" || role === "owner")) return res.status(403).json({ message: "Accès réservé admin" });

    const featureKey = parseFeature(req.body?.featureKey);
    if (!featureKey) return res.status(400).json({ message: "featureKey invalide" });
    const enabled = !!req.body?.enabled;
    const companyId = await getCompanyIdForUser(userId);
    if (!companyId) return res.status(400).json({ message: "Aucune entreprise rattachée" });

    const existing = await db
      .select({ id: companyFeatureOverrides.id })
      .from(companyFeatureOverrides)
      .where(and(eq(companyFeatureOverrides.companyId, companyId), eq(companyFeatureOverrides.featureKey, featureKey)))
      .limit(1);
    if (existing[0]) {
      await db
        .update(companyFeatureOverrides)
        .set({ enabled, updatedAt: new Date() })
        .where(eq(companyFeatureOverrides.id, existing[0].id));
    } else {
      await db.insert(companyFeatureOverrides).values({ companyId, featureKey, enabled });
    }
    const features = await getResolvedFeaturesForUser(userId);
    res.json({ ok: true, features });
  });

  app.post("/api/features/user-override", isAuthenticated, async (req: any, res) => {
    const actingUserId = Number(req?.user?.id);
    if (!Number.isFinite(actingUserId)) return res.status(401).json({ message: "Non authentifié" });
    const roleRows = await db.select({ role: users.role }).from(users).where(eq(users.id, actingUserId)).limit(1);
    const role = String(roleRows[0]?.role || "user");
    if (!(role === "admin" || role === "owner")) return res.status(403).json({ message: "Accès réservé admin" });

    const targetUserId = Number(req.body?.userId);
    const featureKey = parseFeature(req.body?.featureKey);
    if (!Number.isFinite(targetUserId) || !featureKey) return res.status(400).json({ message: "Paramètres invalides" });
    const enabled = !!req.body?.enabled;
    const existing = await db
      .select({ id: userFeatureOverrides.id })
      .from(userFeatureOverrides)
      .where(and(eq(userFeatureOverrides.userId, targetUserId), eq(userFeatureOverrides.featureKey, featureKey)))
      .limit(1);
    if (existing[0]) {
      await db
        .update(userFeatureOverrides)
        .set({ enabled, updatedAt: new Date() })
        .where(eq(userFeatureOverrides.id, existing[0].id));
    } else {
      await db.insert(userFeatureOverrides).values({ userId: targetUserId, featureKey, enabled });
    }
    res.json({ ok: true });
  });
}

