# Auth0 User Profile Management Workflow

## Overview
PortfolioApp uses Auth0 Management API for complete user profile persistence and CRUD operations. This approach eliminates the need for local user profile storage in PostgreSQL, leveraging Auth0's robust user management system for all profile-related data.

## Architecture

### User Profile Storage
- **Primary Storage**: Auth0 user management system
- **Local Database**: Contains only application-specific data (messages, profile chunks for RAG)
- **Profile Data**: Stored in Auth0 user metadata and standard profile fields

### Components

#### Auth0ManagementService (`server/Services/Auth0ManagementService.cs`)
Handles all user profile operations through Auth0 Management API:
- **GetUserAsync()**: Retrieves user profile from Auth0
- **UpdateUserAsync()**: Updates user profile in Auth0
- **User metadata management**: Custom profile fields stored in user_metadata

#### Auth0ProfileController (`server/Controllers/Auth0ProfileController.cs`)
RESTful API endpoints for profile operations:
- **GET /api/auth0-profile**: Get current user's profile
- **PUT /api/auth0-profile**: Update current user's profile
- **Secure endpoints**: JWT-protected with Auth0 authentication

#### Auth0UserProfile Model (`server/Models/Auth0UserProfile.cs`)
Data structure representing Auth0 user profile:
- Maps to Auth0 user object structure
- Includes standard fields (email, name, picture) and custom metadata
- Handles serialization for API communication

### Frontend Integration

#### Profile API Client (`webapp/src/lib/auth0ProfileApi.ts`)
TypeScript client for profile operations:
- Uses Auth0 access tokens for API authentication
- Provides typed interfaces for profile data
- Handles API error states and loading

#### Profile Component (`webapp/src/components/pages/Profile.tsx`)
React component for profile management:
- Form-based profile editing interface
- Real-time profile updates
- Auth0 token integration

## Data Flow

### Profile Retrieval
1. User authenticates with Auth0
2. Frontend receives Auth0 access token
3. API call to `/api/auth0-profile` with bearer token
4. Auth0ManagementService queries Auth0 Management API
5. Profile data returned to frontend

### Profile Updates
1. User submits profile changes through React form
2. Frontend calls `/api/auth0-profile` PUT endpoint
3. Auth0ManagementService updates Auth0 user record
4. Updated profile data returned to frontend
5. UI reflects changes immediately

## Security & Authentication

### Token Management
- Uses Auth0 access tokens for API authentication
- Tokens automatically refreshed by Auth0 SDK
- No local token storage required

### Permissions
- Profile endpoints require valid Auth0 JWT
- Users can only access/modify their own profiles
- Auth0 handles user session management

### Data Privacy
- Profile data stored securely in Auth0's infrastructure
- Complies with Auth0's security standards
- No sensitive data stored in local database

## Configuration

### Auth0 Settings
Required Auth0 configuration in `appsettings.json`:
```json
{
  "Auth0": {
    "Domain": "your-auth0-domain.auth0.com",
    "ClientId": "your-client-id",
    "ClientSecret": "your-client-secret",
    "Audience": "your-api-identifier"
  }
}
```

### Environment Variables
- `AUTH0_DOMAIN`: Auth0 tenant domain
- `AUTH0_CLIENT_ID`: Application client ID
- `AUTH0_CLIENT_SECRET`: Application client secret
- `AUTH0_AUDIENCE`: API identifier

## Benefits

### Simplified Architecture
- Eliminates user profile database tables
- Reduces data synchronization complexity
- Leverages Auth0's proven user management

### Enhanced Security
- Centralized user management
- Auth0's enterprise-grade security
- Automatic compliance with privacy regulations

### Scalability
- Auth0 handles user management scaling
- Reduced local database load
- Focus on application-specific features

## Migration Notes

### Removed Components
- `UserProfile` model and related DTOs
- `UserProfileRepository` and interface
- `user_profiles` database table and indexes
- Local user profile CRUD operations

### Maintained Functionality
- Complete user profile management
- Secure authentication and authorization
- Real-time profile updates
- Form validation and error handling

This workflow provides a robust, secure, and scalable approach to user profile management while reducing maintenance overhead and leveraging Auth0's specialized user management capabilities.