import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/button';

interface HeroProps {
  onOpenResume: () => void;
  onOpenChat: () => void;
}

export function Hero({ onOpenResume, onOpenChat }: HeroProps) {
  return (
    <section className="py-16 sm:py-24">
      <motion.h1
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-4xl sm:text-6xl font-bold tracking-tight"
      >
        Building clean, fast web experiences.
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="mt-4 text-lg max-w-2xl"
        style={{ color: 'var(--text-secondary)' }}
      >
        Full‑stack engineer focusing on performance, DX, and pragmatic design.{' '}
        <Link 
          to="/about" 
          className="text-[--color-accent] hover:underline font-medium"
        >
          Learn more about me →
        </Link>
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="mt-8 flex items-center gap-3"
      >
        <Button onClick={onOpenChat}>Virtual Assistant</Button>
        <Button variant="outline" onClick={onOpenResume} as-child>
          <span className="inline-flex items-center gap-1">
            View resume <ArrowUpRight size={16} />
          </span>
        </Button>
      </motion.div>
    </section>
  );
}
