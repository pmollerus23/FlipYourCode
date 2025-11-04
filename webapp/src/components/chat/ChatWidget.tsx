import { useEffect, useRef, useState } from 'react';
import { startRagChat } from '../../lib/ragClient';
import type { ChatRole } from '../../lib/ragClient';
import { Button } from '../ui/button';
import { Card, CardBody } from '../ui/card';
import { ChatBubble } from './ChatBubble';
import { cn } from '../../lib/cn';
import ReactMarkdown from 'react-markdown';

// If you're protecting /rag/chat with Auth0, wire your token fetch here:
type TokenGetter = () => Promise<string>;
type Props = {
  getAccessTokenSilently?: TokenGetter; // optional
  apiBase?: string; // e.g. "http://localhost:3010"
};

type Msg = { id: string; from: 'user' | 'agent'; text: string };

export function ChatWidget({ getAccessTokenSilently, apiBase }: Props) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [role, setRole] = useState<ChatRole>('default');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<ReturnType<typeof startRagChat> | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  // auto-scroll on new messages
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages]);

  async function ask() {
    const q = input.trim();
    if (!q || loading) return;

    setError(null);
    setLoading(true);
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), from: 'user', text: q }]);
    setInput('');

    let accessToken: string | undefined = undefined;
    try {
      if (getAccessTokenSilently) accessToken = await getAccessTokenSilently();
    } catch {
      // token optional while testing
    }

    // placeholder for the streaming assistant message we will accumulate into
    const agentId = crypto.randomUUID();
    setMessages((prev) => [...prev, { id: agentId, from: 'agent', text: '' }]);

    controllerRef.current = startRagChat(q, role, {
      baseUrl: apiBase,
      accessToken,
      onDelta: (_delta, full) => {
        setMessages((prev) =>
          prev.map((m) => (m.id === agentId ? { ...m, text: full } : m))
        );
      },
      onDone: () => setLoading(false),
      onError: (e) => {
        setLoading(false);
        setError(e instanceof Error ? e.message : 'Something went wrong');
      },
    });
  }

  function stop() {
    controllerRef.current?.stop();
    setLoading(false);
  }

  function clearChat() {
    controllerRef.current?.stop();
    setMessages([]);
    setError(null);
    setLoading(false);
  }

  return (
    <Card className="rounded-none border-none">
      <CardBody className="relative">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-4">
          <h3 className="text-base font-semibold">Ask me a Question!</h3>
          <div className="flex items-center gap-2">
            <RoleSwitch role={role} setRole={setRole} />
            <Button variant="outline" onClick={clearChat}>Clear</Button>
          </div>
        </div>

        {/* Messages - with bottom padding to account for fixed input */}
        <div
          ref={viewportRef}
          className="max-h-[60vh] overflow-y-auto space-y-3 pr-1 pb-20"
        >
          {messages.length === 0 && (
            <div className="text-sm text-muted">
              Ask about my experience, projects, skills, and impact. Try:{" "}
              <span className="font-medium">"Summarize Phil for a backend role."</span>
            </div>
          )}
          {messages.map((m) => (
            <ChatBubble key={m.id} from={m.from}>
              {m.from === 'agent'
                ? <ReactMarkdown>{m.text || (loading ? '…' : '')}</ReactMarkdown>
                : m.text}
            </ChatBubble>
          ))}
        </div>

        {/* Error */}
        {!!error && (
          <div className="mt-3 text-sm rounded-md border border-red-200/50 bg-red-50/40 dark:border-red-500/20 dark:bg-red-500/5 px-3 py-2">
            {error}
          </div>
        )}

        {/* Input - Fixed at bottom */}
        <div className="absolute bottom-6 left-6 right-6 flex items-center gap-2 bg-elevated dark:bg-gray-800 p-3 rounded-md border border-subtle">
          <input
            className="flex-1 rounded-md border border-subtle bg-transparent px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[--color-accent] transition-all"
            placeholder="Ask Virtual Phil anything about my background…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') ask(); }}
            disabled={loading}
          />
          {!loading ? (
            <Button onClick={ask} disabled={!input.trim()}>Send</Button>
          ) : (
            <Button variant="outline" onClick={stop}>Stop</Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}

function RoleSwitch({
  role, setRole
}: { role: ChatRole; setRole: (r: ChatRole) => void }) {
  return (
  <div className="inline-flex items-center rounded-md inset-group">
      <button
        onClick={() => setRole('default')}
        className={cn(
          'px-3 py-1.5 text-xs rounded-l-md',
          role === 'default' ? 'bg-black/5 dark:bg-white/10 font-medium' : 'opacity-70'
        )}
      >
        Default
      </button>
      <button
        onClick={() => setRole('recruiter')}
        className={cn(
          'px-3 py-1.5 text-xs rounded-r-md',
          role === 'recruiter' ? 'bg-black/5 dark:bg-white/10 font-medium' : 'opacity-70'
        )}
      >
        Recruiter
      </button>
    </div>
  );
}
