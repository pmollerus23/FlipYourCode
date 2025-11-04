import { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardBody, CardTitle } from '../ui/card';
import { TalkToMeModal } from '../TalkToMeModal';
import { Copy, Check } from 'lucide-react';

export function Contact() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('phil@flipyourcode.com');
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000); // Reset after 2 seconds
    } catch (err) {
      console.error('Failed to copy email:', err);
    }
  };

  return (
    <>
      <footer className="pb-16">
        <Card>
          <CardBody>
            <CardTitle>Contact</CardTitle>
            <div className="mt-3 mb-4">
              <div className="flex items-center gap-2">
                <p className="text-sm text-primary">
                  <span className="text-muted">Email:</span> <span className="font-medium">phil@flipyourcode.com</span>
                </p>
                <button
                  onClick={copyEmail}
                  className="inline-flex items-center justify-center w-6 h-6 rounded text-muted hover:text-primary hover:bg-black/5 dark:hover:bg-white/10 transition-all duration-200"
                  aria-label="Copy email address"
                >
                  {isCopied ? (
                    <Check size={14} className="text-green-600 dark:text-green-400" />
                  ) : (
                    <Copy size={14} />
                  )}
                </button>
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <Button onClick={() => setIsModalOpen(true)}>
                Talk to Me
              </Button>
              <Button as-child variant="outline">
                <a href="mailto:phil@flipyourcode.com">Direct Email</a>
              </Button>
            </div>
          </CardBody>
        </Card>
      </footer>
      
      <TalkToMeModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </>
  );
}
