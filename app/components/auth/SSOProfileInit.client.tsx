// Client-side component to initialize SSO profile from server data
import { useEffect } from 'react';
import { useLoaderData } from '@remix-run/react';
import { setSSOProfile } from '~/lib/stores/profile';

export function SSOProfileInit() {
  const data = useLoaderData<{ ssoUser?: any }>();

  useEffect(() => {
    if (data?.ssoUser) {
      // Inject SSO profile data from server into client store
      setSSOProfile({
        username: data.ssoUser.username,
        email: data.ssoUser.email,
        avatar: data.ssoUser.avatar,
        bio: '', // SSO doesn't provide bio
        ssoEnabled: true,
        keycloakAccountUrl: data.ssoUser.keycloakAccountUrl,
        logoutUrl: data.ssoUser.logoutUrl,
      });
    }
  }, [data]);

  return null; // This component doesn't render anything
}
