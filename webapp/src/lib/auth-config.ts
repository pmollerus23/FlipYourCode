// Auth0 configuration constants
export const AUTH_SCOPES = {
  ADMIN_ACCESS: 'admin:access',
  USER_MANAGEMENT: 'admin:users',
  THREAD_MANAGEMENT: 'admin:threads',
  // Add more scopes as needed
} as const;

export const AUTH_PERMISSIONS = {
  ADMIN_ACCESS: 'admin:access',
  USER_MANAGEMENT: 'manage:users',
  THREAD_MANAGEMENT: 'manage:threads',
  // Add more permissions as needed
} as const;

// You can use either scopes or permissions based on your Auth0 setup
