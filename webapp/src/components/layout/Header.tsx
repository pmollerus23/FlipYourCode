import { Github, Linkedin } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { ThemeToggle } from '../theme-toggle';
import { ProfileDropdown } from '../ProfileDropdown';

export function Header() {
  const location = useLocation();
  
  return (
  <header className="sticky top-0 z-10 backdrop-blur bg-white/60 dark:bg-black/30 border-b border-subtle dark:border-subtle">
      <div className="max-w-5xl mx-auto flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-8">
          <Link to="/" className="font-semibold text-3xl hover:opacity-80 transition-opacity">
            flipyourcode
          </Link>
          
          <nav className="hidden sm:flex items-center gap-6">
            <Link 
              to="/" 
              className={`text-sm font-medium transition-colors hover:text-[--color-accent] ${
                location.pathname === '/' 
                  ? 'text-[--color-accent]' 
                  : 'text-subtle'
              }`}
            >
              Home
            </Link>
            <Link 
              to="/about" 
              className={`text-sm font-medium transition-colors hover:text-[--color-accent] ${
                location.pathname === '/about' 
                  ? 'text-[--color-accent]' 
                  : 'text-subtle'
              }`}
            >
              About
            </Link>
          </nav>
        </div>
        
        <div className="flex items-center gap-3">
          <a
            href="https://github.com/pmollerus23"
            className="h-10 w-10 inline-flex items-center justify-center rounded-md border border-soft bg-card hover:bg-black/5 dark:hover:bg-white/10 transition-colors shadow-sm"
            aria-label="GitHub"
          >
            <Github size={18} />
          </a>
          <a
            href="https://linkedin.com/in/pmollerus"
            className="h-10 w-10 inline-flex items-center justify-center rounded-md border border-soft bg-card hover:bg-black/5 dark:hover:bg-white/10 transition-colors shadow-sm"
            aria-label="LinkedIn"
          >
            <Linkedin size={18} />
          </a>
          <ThemeToggle />
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
}
