// SSO Context Server-side Helper
// Reads Keycloak identity from OAuth2-Proxy headers

export interface SSOUser {
  username: string;
  email: string;
  name: string;
  avatar: string;
  ssoEnabled: boolean;
  keycloakAccountUrl?: string;
  logoutUrl?: string;
}

interface CloudflareEnv {
  SSO_ENABLED?: string;
  KEYCLOAK_ACCOUNT_URL?: string;
  OAUTH2_LOGOUT_URL?: string;
}

export function getSSOUser(request: Request, env?: CloudflareEnv): SSOUser | null {
  // Check if SSO is enabled via environment variable
  // In Cloudflare Workers, env comes from context, not process.env
  const ssoEnabled = env?.SSO_ENABLED === 'true' || process.env.SSO_ENABLED === 'true';

  console.log('[SSO] Environment check:', {
    cloudflareEnv: env?.SSO_ENABLED,
    processEnv: process.env.SSO_ENABLED,
    finalEnabled: ssoEnabled,
  });

  if (!ssoEnabled) {
    console.log('[SSO] SSO is disabled (SSO_ENABLED != true)');
    return null;
  }

  const headers = request.headers;

  // Debug: Log all headers to see what's being passed
  console.log('[SSO] All headers:', Object.fromEntries(headers.entries()));

  // OAuth2-Proxy sends these headers when authentication succeeds
  const authUser = headers.get('X-Auth-Request-User');
  const authEmail = headers.get('X-Auth-Request-Email');
  const authPreferredUsername = headers.get('X-Auth-Request-Preferred-Username');

  // Fallback headers
  const forwardedUser = headers.get('X-Forwarded-User');
  const forwardedEmail = headers.get('X-Forwarded-Email');

  console.log('[SSO] Auth headers:', {
    authUser,
    authEmail,
    authPreferredUsername,
    forwardedUser,
    forwardedEmail,
  });

  // Try to decode JWT token from Authorization header to get actual name
  let jwtName = '';
  let jwtUsername = '';
  let jwtEmail = '';

  const authHeader = headers.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    try {
      const token = authHeader.substring(7);
      // JWT payload is the second part (header.payload.signature)
      const payloadBase64 = token.split('.')[1];
      if (payloadBase64) {
        // Decode base64url (replace - with + and _ with /)
        const payloadJson = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
        const payload = JSON.parse(payloadJson);
        jwtName = payload.name || '';
        jwtUsername = payload.preferred_username || payload.email || '';
        jwtEmail = payload.email || '';
        console.log('[SSO] JWT decoded:', { jwtName, jwtUsername, jwtEmail });
      }
    } catch (err) {
      console.log('[SSO] Failed to decode JWT:', err);
    }
  }

  // Determine username and email - prefer JWT data over headers
  const username = jwtName || jwtUsername || authPreferredUsername || authUser || forwardedUser || '';
  const email = jwtEmail || authEmail || forwardedEmail || '';

  console.log('[SSO] Resolved:', { username, email });

  // If neither username nor email exists, SSO is not active
  if (!username && !email) {
    console.log('[SSO] No username or email found - returning null');
    return null;
  }

  // Extract display name (prefer username, fallback to email prefix)
  const displayName = username || email?.split('@')[0] || 'User';

  // Generate avatar (can be replaced with Gravatar or Keycloak picture claim)
  const avatarUrl = generateAvatar(displayName, email);

  // Get Keycloak URLs from environment (prefer Cloudflare env, fallback to process.env)
  const keycloakAccountUrl =
    env?.KEYCLOAK_ACCOUNT_URL ||
    process.env.KEYCLOAK_ACCOUNT_URL ||
    'https://auth.unicorncommander.ai/realms/uchub/account';
  const logoutUrl =
    env?.OAUTH2_LOGOUT_URL ||
    process.env.OAUTH2_LOGOUT_URL ||
    '/oauth2/sign_out';

  return {
    username: displayName,
    email,
    name: displayName,
    avatar: avatarUrl,
    ssoEnabled: true,
    keycloakAccountUrl,
    logoutUrl,
  };
}

function generateAvatar(name: string, email?: string): string {
  // Option 1: UI Avatars (simple, no external dependencies)
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=7C3AED&color=fff&size=128`;

  // Option 2: Gravatar (uncomment if you prefer Gravatar)
  // if (email) {
  //   const hash = createHash('md5').update(email.toLowerCase().trim()).digest('hex');
  //   return `https://www.gravatar.com/avatar/${hash}?d=identicon&s=128`;
  // }
}

export function getSSOConfig(): { enabled: boolean; accountUrl?: string; logoutUrl?: string } {
  return {
    enabled: process.env.SSO_ENABLED === 'true',
    accountUrl: process.env.KEYCLOAK_ACCOUNT_URL,
    logoutUrl: process.env.OAUTH2_LOGOUT_URL,
  };
}
