import { cn } from '../../lib/cn';

export function ChatBubble({
  from, // 'user' | 'agent'
  children,
}: {
  from: 'user' | 'agent';
  children: React.ReactNode;
}) {
  const isUser = from === 'user';
  return (
    <div className={cn('flex', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[75ch] rounded-xl px-4 py-3 text-sm leading-6',
          isUser
            ? 'bg-[--color-accent] text-[--color-accent-foreground]'
            : 'border border-subtle bg-card dark:bg-card backdrop-blur'
        )}
      >
        {children}
      </div>
    </div>
  );
}
