import type { Express } from "express";
import { isAuthenticated } from "../replitAuth";

/**
 * Point d'ancrage du domaine Plan d'action.
 * Les endpoints CRUD historiques restent compatibles dans routes.ts.
 */
export function registerActionsDomainRoutes(app: Express) {
  app.get("/api/domain/actions/health", isAuthenticated, (_req, res) => {
    res.json({ ok: true, domain: "actions" });
  });
}

