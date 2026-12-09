import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

export type UserRole =
  | 'GERENTE_GERAL'
  | 'ANALISTA_PRODUCAO'
  | 'ANALISTA_MARKETING'
  | 'GERENTE_EQUIPE'
  | 'VENDEDOR';

export interface AuthUser {
  id_usuario: number;
  nome: string;
  email: string;
  perfil: UserRole;
  id_funcionario: number | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'bebosim-tqs-ceub-2026-secret-key';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function base64UrlEncode(data: string | Buffer): string {
  return Buffer.from(data).toString('base64url');
}

function base64UrlDecode(str: string): string {
  return Buffer.from(str, 'base64url').toString('utf8');
}

export function signToken(user: AuthUser, ttlSeconds = 8 * 3600): string {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = base64UrlEncode(JSON.stringify({ ...user, exp }));
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${signature}`;
}

export function verifyToken(token: string): AuthUser | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(base64UrlDecode(payload)) as AuthUser & { exp: number };
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return {
      id_usuario: decoded.id_usuario,
      nome: decoded.nome,
      email: decoded.email,
      perfil: decoded.perfil,
      id_funcionario: decoded.id_funcionario ?? null
    };
  } catch {
    return null;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Autenticação necessária. Envie o token Bearer.' });
    return;
  }
  const user = verifyToken(authHeader.slice(7).trim());
  if (!user) {
    res.status(401).json({ message: 'Token inválido ou expirado.' });
    return;
  }
  req.user = user;
  next();
}

export function requireRoles(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Usuário não autenticado.' });
      return;
    }
    if (!roles.includes(req.user.perfil)) {
      res.status(403).json({
        message: 'Acesso negado para o seu perfil.',
        perfil_atual: req.user.perfil,
        perfis_permitidos: roles
      });
      return;
    }
    next();
  };
}
