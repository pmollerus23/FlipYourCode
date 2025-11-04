import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredScope?: string;
  fallback?: ReactNode;
}

export const ProtectedRoute = ({ 
  children, 
  requiredScope,
  fallback 
}: ProtectedRouteProps) => {
  const { isLoading, isAuthenticated, user, getAccessTokenSilently, loginWithRedirect } = useAuth0();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [checkingPermission, setCheckingPermission] = useState(false);

  useEffect(() => {
    const checkPermissions = async () => {
      if (!isAuthenticated || !requiredScope) {
        setHasPermission(isAuthenticated);
        return;
      }

      setCheckingPermission(true);
      try {
        // Get the access token which should contain the scopes
        const token = await getAccessTokenSilently();
        
        // Decode the token to check scopes (you might want to use a proper JWT library)
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        
        const payload = JSON.parse(jsonPayload);
        const scopes = payload.scope ? payload.scope.split(' ') : [];
        const permissions = payload.permissions || [];
        
        // Check if user has the required scope or permission
        const hasScope = scopes.includes(requiredScope);
        const hasPermissionClaim = permissions.includes(requiredScope);
        
        setHasPermission(hasScope || hasPermissionClaim);
      } catch (error) {
        console.error('Error checking permissions:', error);
        setHasPermission(false);
      } finally {
        setCheckingPermission(false);
      }
    };

    if (!isLoading) {
      checkPermissions();
    }
  }, [isAuthenticated, isLoading, requiredScope, getAccessTokenSilently]);

  // Show loading state
  if (isLoading || checkingPermission) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-current mx-auto mb-4"></div>
          <p className="text-muted">Loading...</p>
        </div>
      </div>
    );
  }

  // User not authenticated
  if (!isAuthenticated) {
    return (
      fallback || (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center max-w-md mx-auto p-6">
            <h2 className="text-2xl font-bold mb-4 text-primary">
              Authentication Required
            </h2>
            <p className="text-muted mb-6">
              You need to log in to access this page.
            </p>
            <button
              onClick={() => loginWithRedirect()}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
            >
              Log In
            </button>
          </div>
        </div>
      )
    );
  }

  // User authenticated but doesn't have required permission
  if (hasPermission === false) {
    return (
      fallback || (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center max-w-md mx-auto p-6">
            <h2 className="text-2xl font-bold mb-4 text-red-600 dark:text-red-400">
              Access Denied
            </h2>
            <p className="text-muted mb-4">
              You don't have permission to access this page.
            </p>
            <p className="text-sm text-subtle mb-6">
              {user?.email && `Logged in as: ${user.email}`}
              {requiredScope && <><br />Required permission: {requiredScope}</>}
            </p>
            <button
              onClick={() => window.history.back()}
              className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      )
    );
  }

  // User has permission, render children
  return <>{children}</>;
};
