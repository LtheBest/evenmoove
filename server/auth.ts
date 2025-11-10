import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import type { Request, Response, NextFunction } from "express";
import { storage } from "./storage";

const JWT_SECRET = process.env.SESSION_SECRET || "your-secret-key-change-in-production";
const JWT_EXPIRES_IN = "7d";

export interface JWTPayload {
  companyId: string;
  email: string;
}

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

// Middleware pour protéger les routes
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token manquant" });
  }

  const token = authHeader.substring(7);
  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({ error: "Token invalide ou expiré" });
  }

  const company = await storage.getCompany(payload.companyId);
  
  if (!company) {
    return res.status(401).json({ error: "Entreprise non trouvée" });
  }

  // Attacher les données de l'entreprise à la requête
  (req as any).company = company;
  next();
}

// Middleware pour vérifier les limites du plan
export function checkPlanLimit(feature: "events" | "participants" | "vehicles") {
  return async (req: Request, res: Response, next: NextFunction) => {
    const company = (req as any).company;
    
    if (!company) {
      return res.status(401).json({ error: "Non authentifié" });
    }

    if (feature === "vehicles" && !["pro", "premium"].includes(company.plan)) {
      return res.status(403).json({ 
        error: "Cette fonctionnalité nécessite un plan Pro ou Premium" 
      });
    }

    next();
  };
}
