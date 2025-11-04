import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth0 } from '@auth0/auth0-react';
import { 
  User, 
  Mail, 
  Calendar, 
  Edit2, 
  Save, 
  X,
  Shield,
  Check,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { auth0ProfileApi } from '../../lib/auth0ProfileApi';
import type { Auth0UserProfile, Auth0UserProfileRequest } from '../../lib/auth0ProfileApi';

export default function Profile() {
  const { user, isLoading, getAccessTokenSilently } = useAuth0();
  const [profile, setProfile] = useState<Auth0UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Auth0UserProfileRequest>({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && !isLoading) {
      loadProfile();
    }
  }, [user, isLoading]);

  const loadProfile = async () => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Try to get existing profile
      const userProfile = await auth0ProfileApi.getProfile(getAccessTokenSilently);
      setProfile(userProfile);
      setEditedProfile({
        displayName: userProfile.displayName || '',
        firstName: userProfile.firstName || '',
        lastName: userProfile.lastName || '',
        bio: userProfile.bio || '',
        location: userProfile.location || '',
        websiteUrl: userProfile.websiteUrl || '',
        linkedinUrl: userProfile.linkedinUrl || '',
        githubUrl: userProfile.githubUrl || '',
        twitterUrl: userProfile.twitterUrl || '',
        phone: userProfile.phone || '',
        timezone: userProfile.timezone || '',
        locale: userProfile.locale || ''
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'Profile not found') {
        // Auto-sync with Auth0 if profile doesn't exist
        console.log('Profile not found, auto-syncing with Auth0...');
        try {
          const syncedProfile = await auth0ProfileApi.syncProfile(getAccessTokenSilently);
          setProfile(syncedProfile);
          setEditedProfile({
            displayName: syncedProfile.displayName || '',
            firstName: syncedProfile.firstName || '',
            lastName: syncedProfile.lastName || '',
            bio: syncedProfile.bio || '',
            location: syncedProfile.location || '',
            websiteUrl: syncedProfile.websiteUrl || '',
            linkedinUrl: syncedProfile.linkedinUrl || '',
            githubUrl: syncedProfile.githubUrl || '',
            twitterUrl: syncedProfile.twitterUrl || '',
            phone: syncedProfile.phone || '',
            timezone: syncedProfile.timezone || '',
            locale: syncedProfile.locale || ''
          });
          console.log('Profile auto-created successfully');
        } catch (syncErr) {
          console.error('Failed to auto-create profile:', syncErr);
          setError(syncErr instanceof Error ? syncErr.message : 'Failed to create profile');
        }
      } else {
        console.error('Error loading profile:', err);
        setError(err instanceof Error ? err.message : 'Failed to load profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setSaveSuccess(false);
    setError(null);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError(null);
    setSaveSuccess(false);
    
    // Reset edited profile to current profile
    if (profile) {
      setEditedProfile({
        displayName: profile.displayName || '',
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        bio: profile.bio || '',
        location: profile.location || '',
        websiteUrl: profile.websiteUrl || '',
        linkedinUrl: profile.linkedinUrl || '',
        githubUrl: profile.githubUrl || '',
        twitterUrl: profile.twitterUrl || '',
        phone: profile.phone || '',
        timezone: profile.timezone || '',
        locale: profile.locale || ''
      });
    }
  };

  const handleSave = async () => {
    if (!profile) return;
    
    setSaving(true);
    setError(null);
    
    try {
      const updatedProfile = await auth0ProfileApi.updateProfile(editedProfile, getAccessTokenSilently);
      setProfile(updatedProfile);
      setIsEditing(false);
      setSaveSuccess(true);
      
      // Hide success message after 3 seconds
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSyncAuth0 = async () => {
    setSyncing(true);
    setError(null);
    
    try {
      const syncedProfile = await auth0ProfileApi.syncProfile(getAccessTokenSilently);
      setProfile(syncedProfile);
      setEditedProfile({
        displayName: syncedProfile.displayName || '',
        firstName: syncedProfile.firstName || '',
        lastName: syncedProfile.lastName || '',
        bio: syncedProfile.bio || '',
        location: syncedProfile.location || '',
        websiteUrl: syncedProfile.websiteUrl || '',
        linkedinUrl: syncedProfile.linkedinUrl || '',
        githubUrl: syncedProfile.githubUrl || '',
        twitterUrl: syncedProfile.twitterUrl || '',
        phone: syncedProfile.phone || '',
        timezone: syncedProfile.timezone || '',
        locale: syncedProfile.locale || ''
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync with Auth0');
    } finally {
      setSyncing(false);
    }
  };

  const handleInputChange = (field: keyof Auth0UserProfileRequest, value: string) => {
    setEditedProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (isLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-current mx-auto mb-4"></div>
          <p className="text-muted">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4 text-primary">Error Loading Profile</h2>
          <p className="text-muted mb-4">{error}</p>
          <button
            onClick={loadProfile}
            className="px-4 py-2 bg-[--color-accent] text-[--color-accent-foreground] rounded-md hover:opacity-90 transition-opacity"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md mx-auto p-6">
          <h2 className="text-2xl font-bold mb-4 text-primary">Profile Not Found</h2>
          <p className="text-muted mb-4">Unable to load your profile information.</p>
          <button
            onClick={handleSyncAuth0}
            disabled={syncing}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[--color-accent] text-[--color-accent-foreground] rounded-md hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {syncing ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            {syncing ? 'Creating Profile...' : 'Create Profile'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8"
      >
        <h1 className="text-3xl font-bold mb-3">My Profile</h1>
        <p className="text-lg max-w-2xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
          Manage your account information and preferences.
        </p>
      </motion.div>

      {/* Success Message */}
      {saveSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 rounded-lg border border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20"
        >
          <div className="flex items-center gap-2 text-primary dark:text-green-200">
            <Check size={14} />
            <span className="text-sm font-medium">Profile updated successfully!</span>
          </div>
        </motion.div>
      )}

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20"
        >
          <div className="flex items-center gap-2 text-red-800 dark:text-red-200">
            <AlertCircle size={14} />
            <span className="text-sm font-medium">{error}</span>
          </div>
        </motion.div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Photo & Basic Info */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-1 space-y-4"
        >
          {/* Profile Photo */}
          <div className="p-4 rounded-xl border border-subtle dark:border-subtle bg-card dark:bg-card">
            <div className="flex flex-col items-center">
              <div className="relative mb-3">
                <div className="w-32 h-32 rounded-lg overflow-hidden border border-subtle dark:border-subtle shadow-lg bg-card dark:bg-card p-2">
                  {profile.profilePictureUrl ? (
                    <img 
                      src={profile.profilePictureUrl} 
                      alt="Profile" 
                      className="w-full h-full object-cover rounded-md"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center">
                      <User size={32} className="text-muted" />
                    </div>
                  )}
                </div>
              </div>
              <h3 className="text-lg font-semibold text-[rgb(var(--fg))] mb-1">
                {profile.displayName || profile.firstName || profile.email}
              </h3>
              <p className="text-muted text-center text-sm">{profile.email}</p>
            </div>
          </div>

          {/* Quick Info */}
          <div className="p-4 rounded-xl border border-subtle dark:border-subtle bg-card dark:bg-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Account Info</h2>
              <button
                onClick={handleSyncAuth0}
                disabled={syncing}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs border border-subtle dark:border-subtle rounded hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors disabled:opacity-50"
                title="Sync with Auth0"
              >
                {syncing ? (
                  <div className="animate-spin rounded-full h-3 w-3 border-b border-current" />
                ) : (
                  <RefreshCw className="w-3 h-3" />
                )}
                Sync
              </button>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 text-primary dark:text-blue-300" />
                </div>
                <div>
                  <p className="font-medium text-xs text-primary">Email Status</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-secondary">
                      {profile.emailVerified ? 'Verified' : 'Unverified'}
                    </span>
                    {profile.emailVerified && (
                      <Check className="w-3 h-3 text-green-600 dark:text-green-400" />
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                  <Shield className="w-4 h-4 text-primary dark:text-green-300" />
                </div>
                <div>
                  <p className="font-medium text-xs text-primary">Security</p>
                  <p className="text-xs text-secondary">Secure authentication</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-4 h-4 text-primary dark:text-purple-300" />
                </div>
                <div>
                  <p className="font-medium text-xs text-primary">Account Created</p>
                  <p className="text-xs text-secondary">
                    {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>

              {profile.lastLoginAt && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-4 h-4 text-primary dark:text-orange-300" />
                  </div>
                  <div>
                    <p className="font-medium text-xs text-primary">Last Login</p>
                    <p className="text-xs text-secondary">
                      {new Date(profile.lastLoginAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-4 h-4 text-primary dark:text-indigo-300" />
                </div>
                <div>
                  <p className="font-medium text-xs text-primary">Login Count</p>
                  <p className="text-xs text-secondary">
                    {profile.loginCount} times
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Column - Editable Profile Information */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-2"
        >
          <div className="p-4 rounded-xl border border-subtle dark:border-subtle bg-card dark:bg-card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Profile Information</h2>
              {!isEditing ? (
                <button
                  onClick={handleEdit}
                  className="inline-flex items-center gap-2 px-3 py-2 bg-[--color-accent] text-[--color-accent-foreground] rounded-lg hover:opacity-90 transition-opacity font-medium text-sm"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit Profile
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCancel}
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-3 py-2 border border-subtle dark:border-subtle rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors disabled:opacity-50 font-medium text-sm"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-3 py-2 bg-[--color-accent] text-[--color-accent-foreground] rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 font-medium text-sm"
                  >
                    {saving ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {/* Display Name */}
              <div>
                <label className="block text-sm font-medium mb-2 text-primary">Display Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedProfile.displayName || ''}
                    onChange={(e) => handleInputChange('displayName', e.target.value)}
                    className="w-full px-3 py-2 border border-contrast rounded-md text-primary placeholder-muted focus:outline-none focus:ring-2 focus:ring-[--color-accent] transition-colors"
                    style={{ backgroundColor: 'rgb(var(--input-bg))' }}
                    placeholder="Enter your display name"
                  />
                ) : (
                  <div className="px-3 py-2 rounded-md border border-subtle transition-colors" style={{ backgroundColor: 'rgb(var(--surface-alt))', opacity: 0.7 }}>
                    <p className="text-primary">
                      {profile.displayName || <span className="text-muted italic">Not set</span>}
                    </p>
                  </div>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium mb-2 text-primary">Email Address</label>
                <div className="px-3 py-2 rounded-md border border-subtle transition-colors" style={{ backgroundColor: 'rgb(var(--surface-alt))', opacity: 0.7 }}>
                  <div className="flex items-center justify-between">
                    <span className="text-primary">{profile.email}</span>
                    {profile.emailVerified && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-green-700 bg-green-100 dark:text-green-300 dark:bg-green-900/30 rounded-full">
                        <Check className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-muted mt-1">
                  Email address cannot be changed here. Update in your Auth0 account.
                </p>
              </div>

              {/* First Name */}
              <div>
                <label className="block text-sm font-medium mb-2 text-primary">First Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedProfile.firstName || ''}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className="w-full px-3 py-2 border border-contrast rounded-md text-primary placeholder-muted focus:outline-none focus:ring-2 focus:ring-[--color-accent] transition-colors"
                    style={{ backgroundColor: 'rgb(var(--input-bg))' }}
                    placeholder="Enter your first name"
                  />
                ) : (
                  <div className="px-3 py-2 rounded-md border border-subtle transition-colors" style={{ backgroundColor: 'rgb(var(--surface-alt))', opacity: 0.7 }}>
                    <p className="text-primary">
                      {profile.firstName || <span className="text-muted italic">Not set</span>}
                    </p>
                  </div>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label className="block text-sm font-medium mb-2 text-primary">Last Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedProfile.lastName || ''}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className="w-full px-3 py-2 border border-contrast rounded-md text-primary placeholder-muted focus:outline-none focus:ring-2 focus:ring-[--color-accent] transition-colors"
                    style={{ backgroundColor: 'rgb(var(--input-bg))' }}
                    placeholder="Enter your last name"
                  />
                ) : (
                  <div className="px-3 py-2 rounded-md border border-subtle transition-colors" style={{ backgroundColor: 'rgb(var(--surface-alt))', opacity: 0.7 }}>
                    <p className="text-primary">
                      {profile.lastName || <span className="text-muted italic">Not set</span>}
                    </p>
                  </div>
                )}
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm font-medium mb-2 text-primary">Bio</label>
                {isEditing ? (
                  <textarea
                    value={editedProfile.bio || ''}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-contrast rounded-md text-primary placeholder-muted focus:outline-none focus:ring-2 focus:ring-[--color-accent] transition-colors resize-none"
                    style={{ backgroundColor: 'rgb(var(--input-bg))' }}
                    placeholder="Tell us about yourself"
                  />
                ) : (
                  <div className="px-3 py-2 rounded-md border border-subtle transition-colors min-h-[70px]" style={{ backgroundColor: 'rgb(var(--surface-alt))', opacity: 0.7 }}>
                    <p className="text-primary">
                      {profile.bio || <span className="text-muted italic">Not set</span>}
                    </p>
                  </div>
                )}
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium mb-2 text-primary">Location</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedProfile.location || ''}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    className="w-full px-3 py-2 border border-contrast rounded-md text-primary placeholder-muted focus:outline-none focus:ring-2 focus:ring-[--color-accent] transition-colors"
                    style={{ backgroundColor: 'rgb(var(--input-bg))' }}
                    placeholder="Enter your location"
                  />
                ) : (
                  <div className="px-3 py-2 rounded-md border border-subtle transition-colors" style={{ backgroundColor: 'rgb(var(--surface-alt))', opacity: 0.7 }}>
                    <p className="text-primary">
                      {profile.location || <span className="text-muted italic">Not set</span>}
                    </p>
                  </div>
                )}
              </div>

              {/* Note about changes */}
              {isEditing && (
                <div className="p-3 rounded-lg border border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20">
                  <p className="text-xs text-primary dark:text-blue-200">
                    <strong>Note:</strong> Changes to your profile are saved directly to Auth0 metadata. 
                    Email, profile picture, and other Auth0-managed fields cannot be changed here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
