import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { apiRequest, setAccessToken } from '../lib/api';
import type { AuthUser, ConfigStatus, NotificationItem } from '../lib/types';

interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface PortalContextValue {
  config: ConfigStatus | null;
  configLoading: boolean;
  refreshConfig: () => Promise<void>;
  user: AuthUser | null;
  isPreviewMode: boolean;
  enterSetupWorkspace: () => void;
  exitSetupWorkspace: () => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  notifications: NotificationItem[];
  refreshNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  toast: (text: string, type?: 'success' | 'error' | 'info') => void;
  toasts: ToastMessage[];
  dismissToast: (id: number) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ConfigStatus | null>(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('campus_connect_theme');
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('campus_connect_theme', theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const toast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshConfig = useCallback(async () => {
    setConfigLoading(true);
    try {
      const data = await apiRequest<ConfigStatus>('/api/config/status');
      setConfig(data);
    } catch {
      setConfig({
        supabaseConfigured: false,
        hasUrl: false,
        hasAnonKey: false,
        hasServiceRole: false,
        projectHost: null,
        databaseReachable: false,
        schemaReady: false,
        schemaNote: 'Unable to reach portal backend status endpoint.',
        mapsConfigured: false,
        studentPortalUrl: 'https://campus-connect-1-ivory.vercel.app/',
      });
    } finally {
      setConfigLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshConfig();
  }, [refreshConfig]);

  const refreshNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      return;
    }
    try {
      const res = await apiRequest<{ data: NotificationItem[] }>('/api/notifications');
      setNotifications(res.data || []);
    } catch {
      // Silently preserve empty list when disconnected
    }
  }, [user]);

  useEffect(() => {
    void refreshNotifications();
  }, [refreshNotifications]);

  const markNotificationRead = useCallback(async (id: string) => {
    try {
      await apiRequest(`/api/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not update notification.', 'error');
    }
  }, [toast]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiRequest<{ accessToken: string; user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setAccessToken(res.accessToken);
      setUser(res.user);
      setIsPreviewMode(false);
      toast(`Signed in as ${res.user.full_name}`, 'success');
    },
    [toast]
  );

  const logout = useCallback(async () => {
    try {
      if (user) {
        await apiRequest('/api/auth/logout', { method: 'POST' });
      }
    } catch {
      // Clear local session regardless
    }
    setAccessToken(null);
    setUser(null);
    setIsPreviewMode(false);
    setNotifications([]);
  }, [user]);

  const enterSetupWorkspace = useCallback(() => {
    setIsPreviewMode(true);
  }, []);

  const exitSetupWorkspace = useCallback(() => {
    setIsPreviewMode(false);
  }, []);

  return (
    <PortalContext.Provider
      value={{
        config,
        configLoading,
        refreshConfig,
        user,
        isPreviewMode,
        enterSetupWorkspace,
        exitSetupWorkspace,
        login,
        logout,
        theme,
        toggleTheme,
        notifications,
        refreshNotifications,
        markNotificationRead,
        toast,
        toasts,
        dismissToast,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
