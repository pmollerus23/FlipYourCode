import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';

export const useHasScope = (requiredScope: string) => {
  const { isAuthenticated, getAccessTokenSilently, isLoading } = useAuth0();
  const [hasScope, setHasScope] = useState<boolean>(false);
  const [checking, setChecking] = useState<boolean>(false);

  useEffect(() => {
    const checkScope = async () => {
      if (!isAuthenticated || !requiredScope || isLoading) {
        setHasScope(false);
        return;
      }

      setChecking(true);
      try {
        // Try to get token without forcing specific scopes first
        const token = await getAccessTokenSilently();
        
        // Decode the token to check scopes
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
        const hasRequiredScope = scopes.includes(requiredScope);
        const hasRequiredPermission = Array.isArray(permissions) 
          ? permissions.includes(requiredScope)
          : permissions === requiredScope;
        const result = hasRequiredScope || hasRequiredPermission;
        
        setHasScope(result);
      } catch (error) {
        console.error('❌ Error checking scope:', error);
        setHasScope(false);
      } finally {
        setChecking(false);
      }
    };

    checkScope();
  }, [isAuthenticated, isLoading, requiredScope, getAccessTokenSilently]);

  return { hasScope, checking };
};
