import { atom } from 'nanostores';

interface Profile {
  username: string;
  bio: string;
  avatar: string;
  email?: string;
  ssoEnabled?: boolean;
  keycloakAccountUrl?: string;
  logoutUrl?: string;
}

// Initialize with stored profile or defaults
const storedProfile = typeof window !== 'undefined' ? localStorage.getItem('bolt_profile') : null;
const initialProfile: Profile = storedProfile
  ? JSON.parse(storedProfile)
  : {
      username: '',
      bio: '',
      avatar: '',
      email: '',
      ssoEnabled: false,
    };

export const profileStore = atom<Profile>(initialProfile);

export const updateProfile = (updates: Partial<Profile>) => {
  const current = profileStore.get();

  // If SSO is enabled, don't allow updating username/email/avatar
  if (current.ssoEnabled && (updates.username || updates.email || updates.avatar)) {
    console.warn('Cannot update SSO-managed profile fields');
    // Only allow bio updates when SSO enabled
    updates = { bio: updates.bio };
  }

  profileStore.set({ ...current, ...updates });

  // Persist to localStorage (only if not SSO)
  if (typeof window !== 'undefined' && !current.ssoEnabled) {
    localStorage.setItem('bolt_profile', JSON.stringify(profileStore.get()));
  }
};

// Set SSO profile (called when SSO data is injected from server)
export const setSSOProfile = (ssoData: Profile) => {
  profileStore.set({ ...ssoData, ssoEnabled: true });
  // Clear localStorage when SSO is enabled (SSO data comes from server)
  if (typeof window !== 'undefined') {
    localStorage.removeItem('bolt_profile');
  }
};

// Check if profile is SSO-managed
export const isSSOManaged = (): boolean => {
  return profileStore.get().ssoEnabled === true;
};
