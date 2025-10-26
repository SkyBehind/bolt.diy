// SSO Settings Configuration Panel (Admin Only)
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

interface SSOConfig {
  enabled: boolean;
  keycloakAccountUrl: string;
  logoutUrl: string;
}

export function SSOSettingsTab() {
  const [config, setConfig] = useState<SSOConfig>({
    enabled: false,
    keycloakAccountUrl: 'https://auth.unicorncommander.ai/realms/uchub/account',
    logoutUrl: '/oauth2/sign_out',
  });

  const [loading, setLoading] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);

  // Load current SSO config on mount
  useEffect(() => {
    const loadConfig = async () => {
      try {
        // Check if SSO is enabled (from server env)
        const response = await fetch('/api/sso/config');
        if (response.ok) {
          const data = await response.json();
          setConfig(data);
        }
      } catch (error) {
        console.error('Failed to load SSO config:', error);
      }
    };
    loadConfig();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/sso/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (response.ok) {
        toast.success('SSO settings saved successfully! Restart the application to apply changes.');
      } else {
        throw new Error('Failed to save settings');
      }
    } catch (error) {
      toast.error('Failed to save SSO settings');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    try {
      const response = await fetch(config.keycloakAccountUrl, { method: 'HEAD' });
      if (response.ok || response.status === 401) {
        toast.success('Keycloak URL is reachable!');
      } else {
        throw new Error('Connection failed');
      }
    } catch (error) {
      toast.error('Failed to connect to Keycloak URL');
    } finally {
      setTestingConnection(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center gap-2 mb-6">
        <div className="i-ph:shield-check text-2xl text-accent-500" />
        <h2 className="text-2xl font-bold text-bolt-elements-textPrimary">
          SSO Configuration (Keycloak)
        </h2>
      </div>

      <div className="bg-bolt-elements-background-depth-2 rounded-lg border border-bolt-elements-borderColor p-6 space-y-6">
        {/* Enable SSO Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-bolt-elements-textPrimary">
              Enable SSO Authentication
            </h3>
            <p className="text-sm text-bolt-elements-textSecondary mt-1">
              Use Keycloak for user authentication instead of local profiles
            </p>
          </div>
          <button
            onClick={() => setConfig({ ...config, enabled: !config.enabled })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              config.enabled ? 'bg-accent-500' : 'bg-bolt-elements-borderColor'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                config.enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Keycloak Account URL */}
        <div>
          <label className="block text-sm font-medium text-bolt-elements-textPrimary mb-2">
            Keycloak Account URL
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={config.keycloakAccountUrl}
              onChange={(e) => setConfig({ ...config, keycloakAccountUrl: e.target.value })}
              className="flex-1 px-3 py-2 bg-bolt-elements-background-depth-1 border border-bolt-elements-borderColor rounded-md text-bolt-elements-textPrimary"
              placeholder="https://auth.unicorncommander.ai/realms/uchub/account"
              disabled={!config.enabled}
            />
            <button
              onClick={handleTestConnection}
              disabled={!config.enabled || testingConnection}
              className="px-4 py-2 bg-accent-500 text-white rounded-md hover:bg-accent-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {testingConnection ? (
                <>
                  <div className="i-ph:circle-notch animate-spin" />
                  <span>Testing...</span>
                </>
              ) : (
                <>
                  <div className="i-ph:plugs-connected" />
                  <span>Test</span>
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-bolt-elements-textSecondary mt-1">
            Users will be redirected here to manage their account
          </p>
        </div>

        {/* Logout URL */}
        <div>
          <label className="block text-sm font-medium text-bolt-elements-textPrimary mb-2">
            OAuth2 Logout URL
          </label>
          <input
            type="text"
            value={config.logoutUrl}
            onChange={(e) => setConfig({ ...config, logoutUrl: e.target.value })}
            className="w-full px-3 py-2 bg-bolt-elements-background-depth-1 border border-bolt-elements-borderColor rounded-md text-bolt-elements-textPrimary"
            placeholder="/oauth2/sign_out"
            disabled={!config.enabled}
          />
          <p className="text-xs text-bolt-elements-textSecondary mt-1">
            Relative path or full URL for SSO logout
          </p>
        </div>

        {/* Current Status */}
        <div className="border-t border-bolt-elements-borderColor pt-4">
          <h4 className="text-sm font-semibold text-bolt-elements-textPrimary mb-2">
            Current Status
          </h4>
          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-2">
              <div className={`i-ph:${config.enabled ? 'check-circle' : 'x-circle'} ${config.enabled ? 'text-green-500' : 'text-gray-400'}`} />
              <span className="text-bolt-elements-textSecondary">
                SSO: <span className="font-medium text-bolt-elements-textPrimary">{config.enabled ? 'Enabled' : 'Disabled'}</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="i-ph:info text-accent-500" />
              <span className="text-bolt-elements-textSecondary">
                Environment: <code className="px-1 py-0.5 bg-bolt-elements-background-depth-1 rounded text-xs">
                  {process.env.NODE_ENV || 'development'}
                </code>
              </span>
            </div>
          </div>
        </div>

        {/* Instructions */}
        {config.enabled && (
          <div className="bg-accent-500/10 border border-accent-500/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="i-ph:lightbulb text-accent-500 mt-0.5" />
              <div className="flex-1 text-sm">
                <h4 className="font-semibold text-bolt-elements-textPrimary mb-1">
                  OAuth2-Proxy Configuration Required
                </h4>
                <p className="text-bolt-elements-textSecondary">
                  Make sure OAuth2-Proxy is configured to pass user headers:
                </p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-bolt-elements-textSecondary">
                  <li><code className="text-xs bg-bolt-elements-background-depth-1 px-1 py-0.5 rounded">OAUTH2_PROXY_PASS_USER_HEADERS=true</code></li>
                  <li><code className="text-xs bg-bolt-elements-background-depth-1 px-1 py-0.5 rounded">OAUTH2_PROXY_SET_XAUTHREQUEST=true</code></li>
                  <li><code className="text-xs bg-bolt-elements-background-depth-1 px-1 py-0.5 rounded">SSO_ENABLED=true</code> (in Bolt.DIY)</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="flex items-center justify-between pt-4 border-t border-bolt-elements-borderColor">
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-6 py-2 bg-accent-500 text-white rounded-md hover:bg-accent-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="i-ph:circle-notch animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <div className="i-ph:floppy-disk" />
                <span>Save Configuration</span>
              </>
            )}
          </button>
          <p className="text-xs text-bolt-elements-textSecondary">
            Changes require application restart
          </p>
        </div>
      </div>
    </div>
  );
}
