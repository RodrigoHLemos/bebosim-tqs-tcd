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

export interface ApiResponse<T = unknown> {
  ok: boolean;
  status: number;
  data: T;
}

export async function apiRequest<T = unknown>(
  path: string,
  options: { method?: string; body?: unknown; token?: string | null } = {}
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  const resp = await fetch(`/api${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined
  });
  let data: unknown = null;
  const ct = resp.headers.get('content-type') ?? '';
  if (ct.includes('application/json')) {
    data = await resp.json();
  } else {
    data = await resp.text();
  }
  return { ok: resp.ok, status: resp.status, data: data as T };
}
