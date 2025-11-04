import { getAuthenticatedFetch } from './jwt-utils';

export interface Auth0UserProfile {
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
  createdAt?: string;
  updatedAt?: string;
  lastLoginAt?: string;
  loginCount: number;
}

export interface Auth0UserProfileRequest {
  displayName?: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  location?: string;
  websiteUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  twitterUrl?: string;
  phone?: string;
  timezone?: string;
  locale?: string;
}

class Auth0ProfileApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';
  }

  async getProfile(getAccessTokenSilently: () => Promise<string>): Promise<Auth0UserProfile> {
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

  async updateProfile(
    profile: Auth0UserProfileRequest, 
    getAccessTokenSilently: () => Promise<string>
  ): Promise<Auth0UserProfile> {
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

  async syncProfile(getAccessTokenSilently: () => Promise<string>): Promise<Auth0UserProfile> {
    const authenticatedFetch = await getAuthenticatedFetch(getAccessTokenSilently);
    
    const response = await authenticatedFetch(`${this.baseUrl}/profile/sync`, {
      method: 'POST',
    });
    
    if (!response.ok) {
      throw new Error(`Failed to sync profile: ${response.statusText}`);
    }
    
    return response.json();
  }
}

export const auth0ProfileApi = new Auth0ProfileApiClient();