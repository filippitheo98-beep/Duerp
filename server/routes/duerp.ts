import type { Express } from "express";
import { isAuthenticated } from "../replitAuth";

/**
 * Point d'ancrage du domaine DUERP.
 * Les endpoints historiques restent dans routes.ts, mais ce module permet
 * d'isoler progressivement la logique (strangler pattern).
 */
export function registerDuerpDomainRoutes(app: Express) {
  app.get("/api/domain/duerp/health", isAuthenticated, (_req, res) => {
    res.json({ ok: true, domain: "duerp" });
  });
}

