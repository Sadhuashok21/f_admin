import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { initiateLogin, resolveApiOrigin, resolveAccountsUrl } from '../auth/pkce';

export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  role: string;
  adminRole?: string;
  privileges?: Record<string, boolean>;
  profile: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasPrivilege: (key: string) => boolean;
  hasAnyPrivilege: (keys: string[]) => boolean;
  login: (customUser?: any) => void;
  logout: (global?: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('as_auth_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        localStorage.removeItem('as_auth_user');
      }
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(true);

  const apiBase = resolveApiOrigin(import.meta.env.VITE_API_BASE_URL);
  const accountsUrl = resolveAccountsUrl(import.meta.env.VITE_ACCOUNTS_URL);

  // Verify session on mount with silent SSO detection
  useEffect(() => {
    let token = localStorage.getItem('as_access_token');

    const verifyOrDetectSession = async () => {
      // 1. If no local token, check for active central SSO session
      if (!token) {
        try {
          const ssoRes = await fetch(`${apiBase}/api/accounts/sso/check/?client_id=admin`, {
            credentials: 'include',
            headers: { Accept: 'application/json' },
          });
          const ssoData = await ssoRes.json().catch(() => null);
          if (ssoData?.authenticated && ssoData?.access_token) {
            const receivedToken = String(ssoData.access_token);
            token = receivedToken;
            localStorage.setItem('as_access_token', receivedToken);
            const authUser: AuthUser = {
              userId: ssoData.user.user_id,
              name: `${ssoData.user.name} ${ssoData.user.lastname || ''}`.trim(),
              email: ssoData.user.email,
              role: ssoData.user.user_type === 'admin' ? 'Administrator' : 'User',
              adminRole: ssoData.user.admin_role || undefined,
              privileges: ssoData.user.admin_privileges || {},
              profile: ssoData.user.profile || '/as_logo.webp',
            };
            setUser(authUser);
            localStorage.setItem('as_auth_user', JSON.stringify(authUser));
            setIsLoading(false);
            return;
          }
        } catch {
          // Silent SSO check failed
        }
      }

      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetch(`${apiBase}/api/accounts/me/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          // Attempt silent SSO recovery
          try {
            const ssoRes = await fetch(`${apiBase}/api/accounts/sso/check/?client_id=admin`, {
              credentials: 'include',
              headers: { Accept: 'application/json' },
            });
            const ssoData = await ssoRes.json().catch(() => null);
            if (ssoData?.authenticated && ssoData?.access_token) {
              const newToken = String(ssoData.access_token);
              localStorage.setItem('as_access_token', newToken);
              const authUser: AuthUser = {
                userId: ssoData.user.user_id,
                name: `${ssoData.user.name} ${ssoData.user.lastname || ''}`.trim(),
                email: ssoData.user.email,
                role: ssoData.user.user_type === 'admin' ? 'Administrator' : 'User',
                adminRole: ssoData.user.admin_role || undefined,
                privileges: ssoData.user.admin_privileges || {},
                profile: ssoData.user.profile || '/as_logo.webp',
              };
              setUser(authUser);
              localStorage.setItem('as_auth_user', JSON.stringify(authUser));
              setIsLoading(false);
              return;
            }
          } catch {}

          throw new Error('Session expired');
        }

        const data = await res.json();
        if (data.status && data.user) {
          const authUser: AuthUser = {
            userId: data.user.user_id,
            name: `${data.user.name} ${data.user.lastname || ''}`.trim(),
            email: data.user.email,
            role: data.user.user_type === 'admin' ? 'Administrator' : 'User',
            adminRole: data.user.admin_role || undefined,
            privileges: data.user.admin_privileges || {},
            profile: data.user.profile || '/as_logo.webp',
          };
          setUser(authUser);
          localStorage.setItem('as_auth_user', JSON.stringify(authUser));
        } else {
          throw new Error('Session expired');
        }
      } catch {
        setUser(null);
        localStorage.removeItem('as_auth_user');
        localStorage.removeItem('as_access_token');
      } finally {
        setIsLoading(false);
      }
    };

    void verifyOrDetectSession();
  }, [apiBase]);

  const login = useCallback((target?: any) => {
    if (target && typeof target === 'object' && target.email) {
      const updated: AuthUser = {
        userId: target.user_id || target.userId || 'usr_admin_001',
        name: `${target.name || ''} ${target.lastname || ''}`.trim() || 'Admin User',
        email: target.email,
        role: target.user_type === 'admin' ? 'Administrator' : 'User',
        adminRole: target.admin_role || undefined,
        privileges: target.admin_privileges || {},
        profile: target.profile || '/as_logo.webp',
      };
      setUser(updated);
      localStorage.setItem('as_auth_user', JSON.stringify(updated));
    } else {
      // Trigger PKCE SSO flow
      const returnTo = typeof target === 'string' && target.startsWith('/')
        ? target
        : (window.location.pathname + window.location.search + window.location.hash);
      void initiateLogin({
        clientId: 'admin',
        accountsPortalUrl: accountsUrl,
        apiBaseUrl: apiBase,
        redirectUri: `${window.location.origin}/auth/callback`,
      }, returnTo);
    }
  }, [accountsUrl, apiBase]);

  const logout = useCallback(async (global: boolean = true) => {
    const token = localStorage.getItem('as_access_token');
    const endpoint = global ? '/api/accounts/logout-all/' : '/api/accounts/logout/';
    try {
      await fetch(`${apiBase}${endpoint}`, {
        method: 'POST',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch {
      // Proceed with local cleanup even if network request fails
    }

    setUser(null);
    localStorage.removeItem('as_auth_user');
    localStorage.removeItem('as_access_token');
    try {
      sessionStorage.removeItem('pkce_code_verifier');
      sessionStorage.removeItem('pkce_state');
      sessionStorage.removeItem('pkce_return_to');
    } catch {}

    if (global) {
      window.location.assign(`${accountsUrl}/login?logged_out=1`);
    }
  }, [apiBase, accountsUrl]);

  const hasPrivilege = useCallback((key: string): boolean => {
    if (!user || user.role !== 'Administrator') return false;
    if (!user.privileges) return false;
    return Boolean(user.privileges[key]);
  }, [user]);

  const hasAnyPrivilege = useCallback((keys: string[]): boolean => {
    return keys.some((k) => hasPrivilege(k));
  }, [hasPrivilege]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, hasPrivilege, hasAnyPrivilege, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
