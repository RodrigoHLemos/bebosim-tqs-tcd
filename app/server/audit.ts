import type { DatabaseSync } from 'node:sqlite';
import type { AuthUser } from './auth.js';

export function logAudit(
  db: DatabaseSync,
  user: AuthUser | undefined,
  entidade: string,
  acao: string,
  detalhes: Record<string, unknown>
): void {
  db.prepare(`
    INSERT INTO log_auditoria (id_usuario, usuario_email, entidade, acao, detalhes)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    user?.id_usuario ?? null,
    user?.email ?? 'sistema',
    entidade,
    acao,
    JSON.stringify(detalhes)
  );
}
