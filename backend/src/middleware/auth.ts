import { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
dotenv.config();

const API_KEYS = process.env.API_KEYS || '';

/**
 * Split API_KEYS into a map of key -> tenantId.
 * Example: API_KEYS=key1=tenant1,key2=tenant2
 */
export function parseApiKeys(): Record<string, string> {
  const map: Record<string, string> = {};
  if (!API_KEYS) return map;
  API_KEYS.split(',').forEach(pair => {
    const [key, tenant] = pair.split('=');
    if (key && tenant) map[key.trim()] = tenant.trim();
  });
  return map;
}

/**
 * Express middleware that checks for a valid Bearer API key.
 * If valid, it adds req.tenantId and continues.
 * Otherwise, it returns 401.
 */
export function requireAuth(): (req: Request, res: Response, next: NextFunction) => void {
  const apiKeyMap = parseApiKeys();

  return (req, res, next) => {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing Bearer token' });
      return;
    }
    const token = auth.slice('Bearer '.length).trim();

    const tenantId = apiKeyMap[token];
    if (!tenantId) {
      res.status(401).json({ error: 'Invalid API key' });
      return;
    }

    // Attach tenant id for downstream handlers
    (req as any).tenantId = tenantId;
    next();
  };
}

/**
 * Debug endpoint – returns the parsed key→tenant mapping.
 * Useful for quick curl checks.
 */
export function debugKeys(_req: Request, res: Response) => {
  const apiKeyMap = parseApiKeys();
  res.json({ apiKeyMap });
};