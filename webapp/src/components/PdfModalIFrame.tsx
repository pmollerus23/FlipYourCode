// src/components/PdfModalIframe.tsx
import * as Dialog from '@radix-ui/react-dialog';
import { X, Download } from 'lucide-react';
import { useEffect, useRef } from 'react';

type Props = {
  file: string;      // e.g. "/resume.pdf" (serve from public/)
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title?: string;
};

export function PdfModalIframe({ file, open, onOpenChange, title = 'Document' }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const updateIframeTheme = () => {
      const isDark = document.documentElement.classList.contains('dark');
      const iframe = iframeRef.current;
      if (iframe) {
        try {
          const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
          if (iframeDoc) {
            if (isDark) {
              iframeDoc.documentElement.classList.add('dark');
            } else {
              iframeDoc.documentElement.classList.remove('dark');
            }
          }
        } catch (e) {
          // Cross-origin iframe access blocked
        }
      }
    };

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          updateIframeTheme();
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    if (open) {
      // Initial theme sync after iframe loads
      const iframe = iframeRef.current;
      if (iframe) {
        iframe.onload = updateIframeTheme;
      }
    }

    return () => observer.disconnect();
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
  <Dialog.Overlay className="fixed inset-0 overlay-backdrop" />
  <Dialog.Content className="fixed left-1/2 top-1/2 w-[95vw] max-w-5xl h-[85vh] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border border-soft bg-elevated/95 dark:bg-neutral-900/85 backdrop-blur">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-soft/70 dark:border-soft/40">
            <Dialog.Title className="text-sm font-semibold">{title}</Dialog.Title>
            <div className="flex items-center gap-2">
              <a
                href={file}
                download
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-soft hover:bg-black/5 dark:hover:bg-white/10"
                aria-label="Download PDF"
              >
                <Download size={16} />
              </a>
              <Dialog.Close asChild>
                <button
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-soft hover:bg-black/5 dark:hover:bg-white/10"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </Dialog.Close>
            </div>
          </div>

          {/* Viewer */}
          <div className="h-[calc(85vh-56px)]">
            <iframe
              ref={iframeRef}
              src={file}
              className="h-full w-full"
              title={title}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-downloads"
            />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
