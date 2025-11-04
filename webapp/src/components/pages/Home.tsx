import { useState } from 'react';
import { PdfModal } from '../PdfModal';
import { Hero } from '../sections/Hero';
import { Projects } from '../sections/Projects';
import { Contact } from '../sections/Contact';
import { ChatWidget } from '../chat/ChatWidget';
import { useAuth0 } from '@auth0/auth0-react';
import { API_BASE } from '../../lib/config';

export default function Home() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const { getAccessTokenSilently } = useAuth0();

  return (
    <>
      <main className="max-w-5xl mx-auto px-4">
        <Hero onOpenResume={() => setResumeOpen(true)} onOpenChat={() => setChatOpen(true)} />
        <Projects />
        <Contact />
      </main>
      <PdfModal
        file="/resume.pdf"
        open={resumeOpen}
        onOpenChange={setResumeOpen}
        title="Resume"
      />
      {chatOpen && (
        <div className="fixed inset-0 overlay-backdrop flex items-center justify-center z-50">
          <div className="bg-[rgb(var(--bg))] rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden border border-subtle">
            <div className="flex justify-between items-center p-4">
              <h2 className="text-lg font-semibold text-[rgb(var(--fg))]">Chat Assistant</h2>
              <button
                onClick={() => setChatOpen(false)}
                className="text-[rgb(var(--fg))]/60 hover:text-[rgb(var(--fg))]/80 text-xl leading-none"
              >
                ✕
              </button>
            </div>
            <div className="p-0">
              <ChatWidget
                apiBase={API_BASE}
                getAccessTokenSilently={getAccessTokenSilently}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
