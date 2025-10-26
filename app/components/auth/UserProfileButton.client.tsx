// User Profile Button - Shows SSO or local profile
import { useState } from 'react';
import { useStore } from '@nanostores/react';
import { profileStore } from '~/lib/stores/profile';

export function UserProfileButton() {
  const profile = useStore(profileStore);
  const [showMenu, setShowMenu] = useState(false);

  // Don't show if no profile
  if (!profile.username && !profile.email) {
    return null;
  }

  // Don't show header profile button when SSO is enabled
  // User can access profile via settings sidebar avatar dropdown
  if (profile.ssoEnabled) {
    return null;
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-bolt-elements-button-primary-backgroundHover transition-colors"
        title={profile.ssoEnabled ? 'SSO Account' : 'Local Profile'}
      >
        {profile.avatar && (
          <img
            src={profile.avatar}
            alt={profile.username}
            className="w-8 h-8 rounded-full"
          />
        )}
        <span className="text-sm font-medium text-bolt-elements-textPrimary">
          {profile.username}
        </span>
        <div className={`i-ph:caret-${showMenu ? 'up' : 'down'} text-sm`} />
      </button>

      {showMenu && (
        <>
          {/* Backdrop to close menu */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowMenu(false)}
          />

          {/* Dropdown menu */}
          <div className="absolute right-0 mt-2 w-64 bg-bolt-elements-background-depth-2 border border-bolt-elements-borderColor rounded-lg shadow-lg z-20 overflow-hidden">
            {/* Profile info */}
            <div className="px-4 py-3 border-b border-bolt-elements-borderColor">
              <div className="flex items-center gap-3">
                {profile.avatar && (
                  <img
                    src={profile.avatar}
                    alt={profile.username}
                    className="w-12 h-12 rounded-full"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-bolt-elements-textPrimary truncate">
                    {profile.username}
                  </div>
                  {profile.email && (
                    <div className="text-xs text-bolt-elements-textSecondary truncate">
                      {profile.email}
                    </div>
                  )}
                  {profile.ssoEnabled && (
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 mt-1 bg-accent-500/20 rounded text-xs text-accent-400">
                      <div className="i-ph:shield-check" />
                      <span>SSO</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Menu items */}
            <div className="py-1">
              {profile.ssoEnabled ? (
                <>
                  {/* SSO Menu Items */}
                  <a
                    href={profile.keycloakAccountUrl || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-bolt-elements-textPrimary hover:bg-bolt-elements-button-primary-backgroundHover transition-colors"
                  >
                    <div className="i-ph:user-circle" />
                    <span>Manage Account</span>
                    <div className="i-ph:arrow-square-out ml-auto text-xs" />
                  </a>
                  <button
                    onClick={() => {
                      window.location.href = profile.logoutUrl || '/oauth2/sign_out';
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-bolt-elements-textPrimary hover:bg-bolt-elements-button-primary-backgroundHover transition-colors"
                  >
                    <div className="i-ph:sign-out" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <>
                  {/* Local Profile Menu Items */}
                  <a
                    href="/settings"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-bolt-elements-textPrimary hover:bg-bolt-elements-button-primary-backgroundHover transition-colors"
                  >
                    <div className="i-ph:gear" />
                    <span>Settings</span>
                  </a>
                  <a
                    href="/settings#profile"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-bolt-elements-textPrimary hover:bg-bolt-elements-button-primary-backgroundHover transition-colors"
                  >
                    <div className="i-ph:user-circle" />
                    <span>Edit Profile</span>
                  </a>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
