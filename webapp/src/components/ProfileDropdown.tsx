import { useEffect, useRef, useState } from 'react';
import { User, LogIn, UserPlus, Settings, LogOut, Shield } from 'lucide-react';
import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';
import { useHasScope } from '../hooks/useHasScope';
import { AUTH_SCOPES } from '../lib/auth-config';

export function ProfileDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  
  const { 
    user, 
    isAuthenticated, 
    isLoading, 
    loginWithRedirect, 
    logout 
  } = useAuth0();

  const { hasScope: hasAdminAccess } = useHasScope(AUTH_SCOPES.ADMIN_ACCESS);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogin = () => {
    loginWithRedirect({
      authorizationParams: {
        screen_hint: 'login'
      }
    });
    setIsOpen(false);
  };

  const handleSignup = () => {
    loginWithRedirect({
      authorizationParams: {
        screen_hint: 'signup'
      }
    });
    setIsOpen(false);
  };

  const handleProfile = () => {
    navigate('/profile');
    setIsOpen(false);
  };

  const handleAdmin = () => {
    navigate('/admin');
    setIsOpen(false);
  };

  const handleLogout = () => {
    logout({
      logoutParams: {
        returnTo: window.location.origin
      }
    });
    setIsOpen(false);
  };

  if (isLoading) {
    return (
      <div className="h-10 w-10 inline-flex items-center justify-center rounded-md border border-[--color-soft-border] dark:border-[--color-soft-border-dark]">
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-10 w-10 inline-flex items-center justify-center rounded-md border border-soft bg-card hover:bg-black/5 dark:hover:bg-white/10 transition-colors shadow-sm"
        aria-label="Profile menu"
      >
        <User size={18} />
      </button>

  {isOpen && (
  <div className="absolute right-0 mt-2 w-56 bg-elevated dark:bg-gray-800/90 backdrop-blur-sm rounded-lg border border-subtle dark:border-gray-700 dark:shadow-lg dark:shadow-black/40 py-2 z-50 text-primary">
          {!isAuthenticated ? (
            <>
              <button
                onClick={handleLogin}
                className="w-full px-4 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2 text-primary focus:outline-none focus-visible:ring-2 ring-accent"
              >
                <LogIn size={16} />
                Log In
              </button>
              <button
                onClick={handleSignup}
                className="w-full px-4 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2 text-primary focus:outline-none focus-visible:ring-2 ring-accent"
              >
                <UserPlus size={16} />
                Sign Up
              </button>
            </>
          ) : (
            <>
              <div className="px-4 py-2 text-sm border-b border-subtle dark:border-subtle">
                <div className="font-medium text-primary">{user?.name || user?.email}</div>
                <div className="text-xs text-muted">{user?.email}</div>
              </div>
              <button
                onClick={handleProfile}
                className="w-full px-4 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2 text-primary focus:outline-none focus-visible:ring-2 ring-accent"
              >
                <User size={16} />
                View Profile
              </button>
              <div className="relative group">
                <button
                  disabled
                  className="w-full px-4 py-2 text-left text-sm flex items-center gap-2 text-gray-400 dark:text-gray-600 cursor-not-allowed opacity-50"
                >
                  <Settings size={16} />
                  Settings
                </button>
                <div className="absolute left-full top-0 ml-2 px-2 py-1 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                  Coming soon
                </div>
              </div>
              {hasAdminAccess && (
                <button
                  onClick={handleAdmin}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2 text-primary focus:outline-none focus-visible:ring-2 ring-accent"
                >
                  <Shield size={16} />
                  Admin
                </button>
              )}
              <hr className="my-2 border-subtle dark:border-subtle" />
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2 text-red-600 dark:text-red-400 focus:outline-none focus-visible:ring-2 ring-accent"
              >
                <LogOut size={16} />
                Log Out
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
