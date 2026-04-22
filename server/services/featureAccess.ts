import { and, eq } from "drizzle-orm";
import { db } from "../db";
import {
  companies,
  users,
  plans,
  planFeatures,
  companySubscriptions,
  companyFeatureOverrides,
  userFeatureOverrides,
} from "../schemaDialect";
import { FEATURE_KEYS, type FeatureKey } from "@shared/schema";

type FeatureMap = Record<FeatureKey, boolean>;

const DEFAULT_PLAN_FEATURES: Record<"BASIC" | "PRO" | "PREMIUM", FeatureKey[]> = {
  BASIC: ["duerp_core"],
  PRO: ["duerp_core", "action_tracking", "incident_management"],
  PREMIUM: [
    "duerp_core",
    "action_tracking",
    "incident_management",
    "audits_inspections",
    "regulatory_watch",
    "document_management",
  ],
};

function toFeatureMap(enabled: FeatureKey[]): FeatureMap {
  const set = new Set(enabled);
  const out = {} as FeatureMap;
  for (const k of FEATURE_KEYS) out[k] = set.has(k);
  return out;
}

export async function ensureFeatureTablesSeeded() {
  const basic = await db.select().from(plans).where(eq(plans.code, "BASIC")).limit(1);
  const pro = await db.select().from(plans).where(eq(plans.code, "PRO")).limit(1);
  const premium = await db.select().from(plans).where(eq(plans.code, "PREMIUM")).limit(1);
  const existing = new Map<string, number>();

  if (!basic[0]) {
    const [row] = await db.insert(plans).values({ code: "BASIC", name: "Basic" }).returning();
    existing.set("BASIC", Number(row.id));
  } else existing.set("BASIC", Number(basic[0].id));
  if (!pro[0]) {
    const [row] = await db.insert(plans).values({ code: "PRO", name: "Pro" }).returning();
    existing.set("PRO", Number(row.id));
  } else existing.set("PRO", Number(pro[0].id));
  if (!premium[0]) {
    const [row] = await db.insert(plans).values({ code: "PREMIUM", name: "Premium" }).returning();
    existing.set("PREMIUM", Number(row.id));
  } else existing.set("PREMIUM", Number(premium[0].id));

  for (const [planCode, features] of Object.entries(DEFAULT_PLAN_FEATURES) as Array<
    ["BASIC" | "PRO" | "PREMIUM", FeatureKey[]]
  >) {
    const planId = existing.get(planCode);
    if (!planId) continue;
    for (const featureKey of features) {
      const rows = await db
        .select()
        .from(planFeatures)
        .where(and(eq(planFeatures.planId, planId), eq(planFeatures.featureKey, featureKey)))
        .limit(1);
      if (!rows[0]) {
        await db.insert(planFeatures).values({ planId, featureKey, enabled: true });
      }
    }
  }
}

export async function getResolvedFeaturesForUser(userId: number): Promise<FeatureMap> {
  const userRows = await db
    .select({ companyId: users.companyId })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  const companyId = Number(userRows[0]?.companyId);
  if (!Number.isFinite(companyId)) return toFeatureMap(["duerp_core"]);

  const subRows = await db
    .select({ planId: companySubscriptions.planId })
    .from(companySubscriptions)
    .where(and(eq(companySubscriptions.companyId, companyId), eq(companySubscriptions.isActive, true)))
    .limit(1);

  const planId = Number(subRows[0]?.planId);
  let baseFeatures = ["duerp_core"] as FeatureKey[];
  if (Number.isFinite(planId)) {
    const pf = await db
      .select({ featureKey: planFeatures.featureKey, enabled: planFeatures.enabled })
      .from(planFeatures)
      .where(and(eq(planFeatures.planId, planId), eq(planFeatures.enabled, true)));
    baseFeatures = pf.map((r) => r.featureKey as FeatureKey).filter((k) => FEATURE_KEYS.includes(k));
    if (!baseFeatures.includes("duerp_core")) baseFeatures.push("duerp_core");
  }

  const out = toFeatureMap(baseFeatures);

  const companyOverrides = await db
    .select({ featureKey: companyFeatureOverrides.featureKey, enabled: companyFeatureOverrides.enabled })
    .from(companyFeatureOverrides)
    .where(eq(companyFeatureOverrides.companyId, companyId));
  for (const c of companyOverrides) {
    const k = c.featureKey as FeatureKey;
    if (FEATURE_KEYS.includes(k)) out[k] = !!c.enabled;
  }

  const userOverrides = await db
    .select({ featureKey: userFeatureOverrides.featureKey, enabled: userFeatureOverrides.enabled })
    .from(userFeatureOverrides)
    .where(eq(userFeatureOverrides.userId, userId));
  for (const u of userOverrides) {
    const k = u.featureKey as FeatureKey;
    if (FEATURE_KEYS.includes(k)) out[k] = !!u.enabled;
  }

  out.duerp_core = true;
  return out;
}

export async function getCompanyIdForUser(userId: number): Promise<number | null> {
  const rows = await db.select({ companyId: users.companyId }).from(users).where(eq(users.id, userId)).limit(1);
  const companyId = Number(rows[0]?.companyId);
  return Number.isFinite(companyId) ? companyId : null;
}

export async function subscribeCompanyToPlan(companyId: number, planCode: "BASIC" | "PRO" | "PREMIUM") {
  const planRows = await db.select({ id: plans.id }).from(plans).where(eq(plans.code, planCode)).limit(1);
  const planId = Number(planRows[0]?.id);
  if (!Number.isFinite(planId)) throw new Error(`Plan introuvable: ${planCode}`);

  const existing = await db
    .select({ id: companySubscriptions.id })
    .from(companySubscriptions)
    .where(eq(companySubscriptions.companyId, companyId))
    .limit(1);
  if (existing[0]) {
    await db
      .update(companySubscriptions)
      .set({ planId, isActive: true, updatedAt: new Date() })
      .where(eq(companySubscriptions.id, existing[0].id));
  } else {
    await db.insert(companySubscriptions).values({ companyId, planId, isActive: true });
  }
}

