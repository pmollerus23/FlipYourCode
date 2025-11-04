export type ChatRole = 'default' | 'recruiter';

export type StreamController = {
  stop: () => void;
};

type OnDelta = (deltaText: string, fullText: string) => void;
type OnDone = (finalText: string) => void;
type OnError = (err: unknown) => void;

export function startRagChat(
  Question: string,
  Role: ChatRole = 'default',
  opts?: {
    baseUrl?: string;          // default: same origin
    accessToken?: string;      // optional Auth header
    onDelta?: OnDelta;
    onDone?: OnDone;
    onError?: OnError;
    signal?: AbortSignal;      // optional external abort
  }
): StreamController {
  const base = opts?.baseUrl ?? '';
  const ctrl = new AbortController();
  const signal = opts?.signal ?? ctrl.signal;

  (async () => {
    try {
      const res = await fetch(`${base}/rag/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(opts?.accessToken ? { Authorization: `Bearer ${opts.accessToken}` } : {})
        },
        body: JSON.stringify({ question: Question, role: Role }),
        signal,
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let full = '';

      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = dec.decode(value, { stream: true });

        for (const line of chunk.split('\n')) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();

          if (!data || data === '{"done": true}') {
            if (data === '{"done": true}' && opts?.onDone) opts.onDone(full);
            continue;
          }
          try {
            const { delta } = JSON.parse(data);
            if (delta) {
              full += delta;
              opts?.onDelta?.(delta, full);
            }
          } catch (e) {
            // ignore parse blips to keep stream resilient
          }
        }
      }
      opts?.onDone?.(full);
    } catch (e) {
      if ((e as any)?.name === 'AbortError') return;
      opts?.onError?.(e);
    }
  })();

  return {
    stop: () => ctrl.abort(),
  };
}
