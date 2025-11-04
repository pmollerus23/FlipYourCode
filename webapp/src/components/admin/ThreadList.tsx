import type { Thread } from '../../lib/contactApi';

export function ThreadList({
  threads,
  activeId,
  onOpen,
  loading,
}: {
  threads: Thread[];
  activeId?: string | null;
  onOpen: (id: string) => void;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-16 w-full animate-pulse rounded-md bg-black/5 dark:bg-white/10" />
        ))}
      </div>
    );
  }

  if (!threads.length) {
    return <div className="text-sm opacity-60">No threads yet.</div>;
  }

  return (
    <div className="space-y-2 overflow-y-auto max-h-[70vh] pr-1">
      {threads.map((t) => (
        <button
          key={t.threadId}
          onClick={() => onOpen(t.threadId)}
          className={`w-full text-left rounded-md border border-soft px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10 transition-colors ${
            activeId === t.threadId ? 'ring-2 ring-accent bg-black/5 dark:bg-white/10' : ''
          }`}
        >
          <div className="line-clamp-1 text-sm font-medium">{t.subject ?? '(no subject)'}</div>
          <div className="text-xs opacity-70">
            {t.guestName ? `${t.guestName} • ` : ''}{t.guestEmail}
          </div>
          <div className="text-[11px] opacity-50">{new Date(t.createdAt).toLocaleString()}</div>
        </button>
      ))}
    </div>
  );
}
