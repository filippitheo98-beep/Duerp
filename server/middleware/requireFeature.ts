import type { RequestHandler } from "express";
import type { FeatureKey } from "@shared/schema";
import { getResolvedFeaturesForUser } from "../services/featureAccess";

export function requireFeature(feature: FeatureKey): RequestHandler {
  return async (req: any, res, next) => {
    try {
      const userId = Number(req?.user?.id);
      if (!Number.isFinite(userId)) return res.status(401).json({ message: "Non authentifié" });
      const features = await getResolvedFeaturesForUser(userId);
      if (!features[feature]) return res.status(403).json({ message: "Fonctionnalité indisponible dans votre offre" });
      return next();
    } catch (e: any) {
      return res.status(500).json({ message: e?.message || "Erreur contrôle fonctionnalités" });
    }
  };
}

