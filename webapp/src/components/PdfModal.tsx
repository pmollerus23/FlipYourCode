// src/components/PdfModal.tsx
import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useRef, useState } from 'react';
import { Document, Page } from 'react-pdf';
import { X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Download, Maximize2 } from 'lucide-react';

type PdfModalProps = {
  file: string | URL | Blob; // e.g. '/resume.pdf'
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title?: string;
};

export function PdfModal({ file, open, onOpenChange, title = 'Document' }: PdfModalProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [page, setPage] = useState(1);
  const [scale, setScale] = useState(1.2); // Start with better default scale
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | undefined>(undefined);

  // Fit to container width on resize and calculate initial scale
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    
    const updateSize = () => {
      const containerWidth = el.clientWidth;
      setWidth(containerWidth - 32); // Account for padding
    };
    
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    updateSize(); // Initial call
    
    return () => ro.disconnect();
  }, []);

  const onDocLoad = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPage(1);
    // Keep the current scale instead of resetting to 1
  };

  const fitToWidth = () => {
    if (width) {
      // Calculate scale to fit page width to container
      const pageWidth = 595; // Approximate A4 width in points
      const targetWidth = width * 0.9; // Use 90% of container
      const newScale = targetWidth / pageWidth;
      setScale(Math.max(0.5, Math.min(3, newScale)));
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in data-[state=closed]:fade-out" />
        <Dialog.Content className="fixed left-1/2 top-20 w-[90vw] max-w-4xl h-[calc(100vh-6rem)] -translate-x-1/2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 backdrop-blur-sm p-0 shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 flex flex-col z-50">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-t-xl">
            <Dialog.Title className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</Dialog.Title>
            <div className="flex items-center gap-2">
              <a
                href={typeof file === 'string' ? file : '#'}
                download
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Download PDF"
              >
                <Download size={16} />
              </a>
              <Dialog.Close asChild>
                <button
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </Dialog.Close>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <button
              className="h-8 w-8 inline-flex items-center justify-center rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              onClick={() => setScale((s) => Math.min(3, +(s + 0.2).toFixed(1)))}
              aria-label="Zoom in"
            >
              <ZoomIn size={16} />
            </button>
            <button
              className="h-8 w-8 inline-flex items-center justify-center rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              onClick={() => setScale((s) => Math.max(0.5, +(s - 0.2).toFixed(1)))}
              aria-label="Zoom out"
            >
              <ZoomOut size={16} />
            </button>
            
            <button
              className="h-8 px-2 inline-flex items-center justify-center rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              onClick={fitToWidth}
              aria-label="Fit to width"
            >
              <Maximize2 size={14} />
            </button>

            <div className="mx-3 h-5 w-px bg-gray-300 dark:bg-gray-600" />

            <button
              className="h-8 w-8 inline-flex items-center justify-center rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-xs tabular-nums text-gray-700 dark:text-gray-300 min-w-[60px] text-center">
              {page} / {numPages || '—'}
            </span>
            <button
              className="h-8 w-8 inline-flex items-center justify-center rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => setPage((p) => Math.min(numPages || 1, p + 1))}
              disabled={!numPages || page >= numPages}
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>

            <div className="mx-3 h-5 w-px bg-gray-300 dark:bg-gray-600" />
            
            <span className="text-xs text-gray-600 dark:text-gray-400">
              {Math.round(scale * 100)}%
            </span>
          </div>

          {/* Viewer */}
          <div className="flex-1 overflow-auto bg-gray-100 dark:bg-gray-800 p-4">
            <div ref={containerRef} className="mx-auto max-w-full flex justify-center">
              <Document
                file={
                  typeof file === 'string'
                    ? file
                    : file instanceof Blob
                    ? file
                    : file instanceof URL
                    ? file.toString()
                    : undefined
                }
                onLoadSuccess={onDocLoad}
                loading={<Skeleton />}
                error={<ErrorBox />}
                className="shadow-lg"
              >
                <Page
                  pageNumber={page}
                  width={width ? Math.floor(width * 0.9) : 600} // Use 90% of container width with fallback
                  scale={scale}
                  renderAnnotationLayer={false}
                  renderTextLayer={false}
                  className="border border-gray-300 dark:border-gray-600 bg-white shadow-lg"
                />
              </Document>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Skeleton() {
  return (
    <div className="mx-auto h-[70vh] w-[600px] max-w-full animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600" />
  );
}

function ErrorBox() {
  return (
    <div className="mx-auto max-w-[600px] rounded-lg border border-red-300 dark:border-red-500 bg-red-50 dark:bg-red-900/20 p-6 text-center">
      <div className="text-red-600 dark:text-red-400 font-medium mb-2">
        Failed to load PDF
      </div>
      <div className="text-sm text-red-500 dark:text-red-300">
        Please check the file path and try again.
      </div>
    </div>
  );
}
