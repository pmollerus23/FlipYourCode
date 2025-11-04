import type { Message, Thread } from '../../lib/contactApi';
import { Button } from '../ui/button';
import { useRef, useEffect } from 'react';

export function ThreadDetail({
  meta,
  messages,
  reply,
  setReply,
  onSend,
  sending,
  loading,
}: {
  meta: Thread | null;
  messages: Message[];
  reply: string;
  setReply: (v: string) => void;
  onSend: () => void;
  sending: boolean;
  loading: boolean;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  if (!meta && !loading) return <div className="text-sm opacity-70">Select a thread</div>;
  if (loading) return <div className="text-sm opacity-70">Loading thread…</div>;

  return (
    <>
      {meta && (
  <div className="mb-3 rounded-md border border-soft p-3 text-sm bg-card">
          <div className="font-medium">{meta.subject ?? '(no subject)'}</div>
          <div className="opacity-70">{meta.guestName ? `${meta.guestName} • ` : ''}{meta.guestEmail}</div>
        </div>
      )}

      <div ref={scrollerRef} className="mb-3 flex-1 space-y-2 overflow-y-auto max-h-[54vh] pr-1">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-md px-3 py-2 text-sm max-w-[75%] ${
              m.direction === 'me_to_guest'
                ? 'ml-auto bg-[--color-accent] text-[--color-accent-foreground]'
                : 'border border-soft bg-card'
            }`}
          >
            {m.body}
            <div className="mt-1 text-[11px] opacity-60">{new Date(m.createdAt).toLocaleString()}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          className="flex-1 rounded-md border border-soft bg-input dark:bg-input px-3 py-2 placeholder-muted focus:outline-none focus:ring-2 ring-accent"
          placeholder="Write a reply…"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') onSend(); }}
        />
        <Button onClick={onSend} disabled={!reply.trim() || sending}>
          {sending ? 'Sending…' : 'Send'}
        </Button>
      </div>
    </>
  );
}
