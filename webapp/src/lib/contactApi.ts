import { API_BASE } from './config';

// ---------- Types ----------
export type ContactPayload = {
  name?: string;
  email: string;
  subject: string;
  message: string;
};

export type Thread = {
  threadId: string;
  subject: string | null;
  guestEmail: string;
  guestName: string | null;
  createdAt: string; // ISO
};

export type Message = {
  id: number;
  direction: 'guest_to_me' | 'me_to_guest';
  body: string;
  createdAt: string; // ISO
};

export type ListThreadsParams = {
  q?: string;        // server-side search (optional, future-proof)
  page?: number;     // pagination (optional)
  pageSize?: number; // pagination (optional)
};

// ---------- Small helpers ----------
async function authHeaders(getToken?: () => Promise<string>): Promise<Record<string, string>> {
  if (!getToken) return {};
  try {
    const token = await getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch (error) {
    console.error('Error getting access token:', error);
    return {};
  }
}

async function handleJson<T>(res: Response): Promise<T> {
  // Try to parse JSON error bodies; fall back to text
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      msg = typeof data === 'string' ? data : data?.error ?? JSON.stringify(data);
    } catch {
      try { msg = await res.text(); } catch {}
    }
    throw new Error(msg || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

function withTimeout(ms: number, signal?: AbortSignal) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms);
  if (signal) signal.addEventListener('abort', () => ctrl.abort(), { once: true });
  return { signal: ctrl.signal, cleanup: () => clearTimeout(id) };
}

// ---------- Public API ----------
export async function createContact(payload: ContactPayload, opts?: { signal?: AbortSignal }) {
  const { signal, cleanup } = withTimeout(15000, opts?.signal);
  try {
    const res = await fetch(`${API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    });
    return handleJson<{ ok: boolean; threadId: string }>(res);
  } finally {
    cleanup();
  }
}

export async function listThreads(
  getToken?: () => Promise<string>,
  params?: ListThreadsParams,
  opts?: { signal?: AbortSignal }
) {
  const qs = new URLSearchParams();
  if (params?.q) qs.set('q', params.q);
  if (params?.page) qs.set('page', String(params.page));
  if (params?.pageSize) qs.set('pageSize', String(params.pageSize));

  const url = `${API_BASE}/threads${qs.toString() ? `?${qs}` : ''}`;
  const { signal, cleanup } = withTimeout(15000, opts?.signal);
  try {
    const res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(await authHeaders(getToken)),
      },
      signal,
    });
    return handleJson<Thread[]>(res);
  } finally {
    cleanup();
  }
}

export async function getThread(
  id: string,
  getToken?: () => Promise<string>,
  opts?: { signal?: AbortSignal }
) {
  const { signal, cleanup } = withTimeout(20000, opts?.signal);
  try {
    const res = await fetch(`${API_BASE}/threads/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(await authHeaders(getToken)),
      },
      signal,
    });
    return handleJson<{ thread: Thread; messages: Message[] }>(res);
  } finally {
    cleanup();
  }
}

export async function replyToThread(
  id: string,
  body: string,
  getToken?: () => Promise<string>,
  opts?: { signal?: AbortSignal }
) {
  const { signal, cleanup } = withTimeout(15000, opts?.signal);
  try {
    const res = await fetch(`${API_BASE}/threads/${id}/reply`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(await authHeaders(getToken)),
      },
      body: JSON.stringify({ body }),
      signal,
    });
    return handleJson<{ ok: boolean }>(res);
  } finally {
    cleanup();
  }
}
