import { useEffect, useMemo, useState } from 'react';
import { getThread, listThreads, replyToThread, type Thread, type Message } from '../../lib/contactApi';
import { ThreadList } from '../../components/admin/ThreadList';
import { ThreadDetail } from '../../components/admin/ThreadDetail';
import { Button } from '../../components/ui/button';

// if you use Auth0, pass getAccessTokenSilently via props or context
type Props = { getAccessTokenSilently?: () => Promise<string> };

export default function ThreadsPage({ getAccessTokenSilently }: Props) {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [meta, setMeta] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reply, setReply] = useState('');
  const [query, setQuery] = useState('');
  const [loadingList, setLoadingList] = useState(false);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh] = useState(true);

  async function loadThreads() {
    setLoadingList(true);
    setError(null);
    try {
      const data = await listThreads(getAccessTokenSilently);
      setThreads(data);
    } catch (e: any) {
      setError(e?.message || 'Failed to load threads');
    } finally {
      setLoadingList(false);
    }
  }

  async function openThread(id: string) {
    setActiveId(id);
    setLoadingThread(true);
    setError(null);
    try {
      const data = await getThread(id, getAccessTokenSilently);
      setMeta(data.thread);
      setMessages(data.messages);
    } catch (e: any) {
      setError(e?.message || 'Failed to load thread');
    } finally {
      setLoadingThread(false);
    }
  }

  async function sendReply() {
    if (!activeId || !reply.trim()) return;
    setSending(true);
    setError(null);
    try {
      await replyToThread(activeId, reply, getAccessTokenSilently);
      setReply('');
      await openThread(activeId); // refresh thread
    } catch (e: any) {
      setError(e?.message || 'Failed to send');
    } finally {
      setSending(false);
    }
  }

  // auto refresh list every 30s
  useEffect(() => {
    loadThreads();
    if (!autoRefresh) return;
    const id = setInterval(loadThreads, 30000);
    return () => clearInterval(id);
  }, [autoRefresh]);

  // filtered view
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(t =>
      (t.subject ?? '').toLowerCase().includes(q) ||
      (t.guestEmail ?? '').toLowerCase().includes(q) ||
      (t.guestName ?? '').toLowerCase().includes(q)
    );
  }, [threads, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Message Threads</h1>
        <div className="flex items-center gap-2">
          <input
            className="rounded-md border border-soft bg-input dark:bg-input px-3 py-2 text-sm placeholder-muted focus:outline-none focus:ring-2 ring-accent"
            placeholder="Search subject, name, email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button variant="outline" onClick={loadThreads} disabled={loadingList}>
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-300/60 bg-red-50/60 px-3 py-2 text-sm dark:border-red-500/30 dark:bg-red-500/10">
          {error}
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-1">
          <ThreadList
            threads={filtered}
            activeId={activeId}
            onOpen={openThread}
            loading={loadingList}
          />
        </div>
        <div className="col-span-2 flex flex-col">
          <ThreadDetail
            meta={meta}
            messages={messages}
            reply={reply}
            setReply={setReply}
            onSend={sendReply}
            sending={sending}
            loading={loadingThread}
          />
        </div>
      </div>
    </div>
  );
}
