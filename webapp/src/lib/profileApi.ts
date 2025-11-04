import { getAuthenticatedFetch } from './jwt-utils';

export interface UserProfile {
  userId: string;
  email: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  nickname?: string;
  bio?: string;
  location?: string;
  websiteUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  twitterUrl?: string;
  profilePictureUrl?: string;
  phone?: string;
  timezone?: string;
  locale?: string;
  emailVerified: boolean;
  isActive: boolean;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface UserProfileRequest {
  displayName?: string;
  firstName?: string;
  lastName?: string;
  nickname?: string;
  bio?: string;
  location?: string;
  websiteUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  twitterUrl?: string;
  phone?: string;
  timezone?: string;
  locale?: string;
  metadata?: Record<string, any>;
}

export interface ConflictResponse {
  message: string;
  email: string;
  existingProfile?: UserProfile;
}

export class ProfileConflictError extends Error {
  public email: string;
  public existingProfile?: UserProfile;

  constructor(conflictData: ConflictResponse) {
    super(conflictData.message);
    this.name = 'ProfileConflictError';
    this.email = conflictData.email;
    this.existingProfile = conflictData.existingProfile;
  }
}

class ProfileApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';
  }

  async getProfile(getAccessTokenSilently: () => Promise<string>): Promise<UserProfile> {
    const authenticatedFetch = await getAuthenticatedFetch(getAccessTokenSilently);
    
    const response = await authenticatedFetch(`${this.baseUrl}/profile`);
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Profile not found');
      }
      throw new Error(`Failed to fetch profile: ${response.statusText}`);
    }
    
    return response.json();
  }

  async createProfile(
    profile: UserProfileRequest, 
    getAccessTokenSilently: () => Promise<string>
  ): Promise<UserProfile> {
    const authenticatedFetch = await getAuthenticatedFetch(getAccessTokenSilently);
    
    const response = await authenticatedFetch(`${this.baseUrl}/profile`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(profile),
    });
    
    if (!response.ok) {
      if (response.status === 409) {
        const conflictData: ConflictResponse = await response.json();
        throw new ProfileConflictError(conflictData);
      }
      throw new Error(`Failed to create profile: ${response.statusText}`);
    }
    
    return response.json();
  }

  async updateProfile(
    profile: UserProfileRequest, 
    getAccessTokenSilently: () => Promise<string>
  ): Promise<UserProfile> {
    const authenticatedFetch = await getAuthenticatedFetch(getAccessTokenSilently);
    
    const response = await authenticatedFetch(`${this.baseUrl}/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(profile),
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Profile not found');
      }
      throw new Error(`Failed to update profile: ${response.statusText}`);
    }
    
    return response.json();
  }

  async deleteProfile(getAccessTokenSilently: () => Promise<string>): Promise<void> {
    const authenticatedFetch = await getAuthenticatedFetch(getAccessTokenSilently);
    
    const response = await authenticatedFetch(`${this.baseUrl}/profile`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Profile not found');
      }
      throw new Error(`Failed to delete profile: ${response.statusText}`);
    }
  }

  async syncWithAuth0(getAccessTokenSilently: () => Promise<string>): Promise<UserProfile> {
    const authenticatedFetch = await getAuthenticatedFetch(getAccessTokenSilently);
    
    const response = await authenticatedFetch(`${this.baseUrl}/profile/sync-auth0`, {
      method: 'POST',
    });
    
    if (!response.ok) {
      if (response.status === 409) {
        const conflictData: ConflictResponse = await response.json();
        throw new ProfileConflictError(conflictData);
      }
      throw new Error(`Failed to sync profile with Auth0: ${response.statusText}`);
    }
    
    return response.json();
  }
}

export const profileApi = new ProfileApiClient();
