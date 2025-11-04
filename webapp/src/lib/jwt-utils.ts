/**
 * Decode a JWT token and return its payload
 */
export function decodeJWT(token: string): any {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}

/**
 * Check if a token contains a specific scope
 */
export function hasScope(token: string, requiredScope: string): boolean {
  const payload = decodeJWT(token);
  if (!payload) return false;

  // Check scope claim
  const scopes = payload.scope ? payload.scope.split(' ') : [];
  if (scopes.includes(requiredScope)) return true;

  // Check permissions claim (alternative)
  const permissions = payload.permissions || [];
  if (permissions.includes(requiredScope)) return true;

  return false;
}

/**
 * Get an authenticated fetch function that includes the Authorization header
 */
export async function getAuthenticatedFetch(
  getAccessTokenSilently: () => Promise<string>
): Promise<typeof fetch> {
  const token = await getAccessTokenSilently();
  
  return (url: RequestInfo | URL, options: RequestInit = {}) => {
    const headers = new Headers(options.headers);
    headers.set('Authorization', `Bearer ${token}`);
    
    return fetch(url, {
      ...options,
      headers,
    });
  };
}
