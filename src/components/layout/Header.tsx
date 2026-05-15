'use client';

import { useState, useRef, useEffect } from 'react';
import { Menu, ChevronDown, LogOut, User, LockKeyhole, Maximize2, Minimize2, Bell, LayoutGrid, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/lib/stores/ui/sidebar.store';
import { useLayoutStore } from '@/lib/stores/ui/layout.store';
import useAuthStore from '@/lib/stores/global/user';
import { useRouter } from 'next/navigation';
import storage from '@/components/utils/storageUtils';
import { useSubordinateLeaveApplicationsStore } from '@/lib/stores/leave-approval/subordinate-leave-applications-store';
import { useNotificationStore } from '@/lib/stores/employee/notifications-store';
import { Button } from '@/components/ui/button';
import { getAccessTokenByApp, getUserById } from '@/services/api/applications';

const MODULE_COLOR_MAP: Record<string, { bg: string; ring: string; text: string }> = {
  HRIS: { bg: '#7c3aed', ring: 'rgba(124,58,237,0.2)', text: '#7c3aed' },
  TRAX: { bg: '#ea580c', ring: 'rgba(234,88,12,0.2)',  text: '#ea580c' },
  VINEX: { bg: '#059669', ring: 'rgba(5,150,105,0.2)',  text: '#059669' },
  RC:   { bg: '#dc2626', ring: 'rgba(220,38,38,0.2)',  text: '#dc2626' },
};

interface AllowedModule {
  module_id: number;
  description: string;
  module_code: string;
  module_name: string;
}

interface HeaderProps {
  title?: string;
}

export function Header({ title }: HeaderProps) {
  const { isCollapsed, toggle, toggleMobile } = useSidebarStore();
  const { isFullWidth, toggleFullWidth } = useLayoutStore();
  const { userDetails, logout } = useAuthStore();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [allowedModules, setAllowedModules] = useState<AllowedModule[]>([]);
  const [modulesLoading, setModulesLoading] = useState(true);
  const [appLinkBusy, setAppLinkBusy] = useState<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Notifications
  const { leaveApplications, getSubordinateLeaveApplications } =
    useSubordinateLeaveApplicationsStore();
  const notificationStore = useNotificationStore();
  const { notifications, unreadCount } = notificationStore;

  const pendingLeaveApplications = leaveApplications.filter((app) =>
    app.status_name.toLowerCase().includes('pending')
  );

  const totalNotificationCount = pendingLeaveApplications.length + (unreadCount || 0);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setNotificationOpen(false);
      }
    }

    if (dropdownOpen || notificationOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [dropdownOpen, notificationOpen]);

  // Load notifications and leave applications
  useEffect(() => {
    if (userDetails?.employee_id) {
      getSubordinateLeaveApplications(Number(userDetails.employee_id));
      notificationStore.getNotifications(Number(userDetails.employee_id));
      notificationStore.getUnreadCount(Number(userDetails.employee_id));
    }
  }, [userDetails?.employee_id, getSubordinateLeaveApplications]);

  // Fetch allowed modules for the user
  useEffect(() => {
    const fetchAllowedModules = async () => {
      try {
        const SSOToken = storage.getItem('sso_token') as string;
        if (!SSOToken) {
          setModulesLoading(false);
          return;
        }

        const decodeJWT = (token: string) => {
          try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            return JSON.parse(window.atob(base64));
          } catch {
            return null;
          }
        };

        const decodedToken = decodeJWT(SSOToken);
        if (!decodedToken?.userId) {
          setModulesLoading(false);
          return;
        }

        const result = await getUserById(decodedToken.userId);

        if (result.status === 'ok') {
          const userData = result.data?.data?.[0];
          const modules = userData?.allowed_modules;
          
          if (modules && Array.isArray(modules)) {
            // Exclude HR_APP from the header (it's the current app)
            const filteredModules = modules.filter((m) => m.module_code !== 'HR_APP');
            setAllowedModules(filteredModules);
          }
        }
      } catch (error) {
        console.error('Failed to fetch allowed modules:', error);
      } finally {
        setModulesLoading(false);
      }
    };

    fetchAllowedModules();
  }, []);

  const handleLogout = async () => {
    try {
      logout();
      setDropdownOpen(false);
      window.location.href =
        process.env.NEXT_PUBLIC_SIGNOUT_URL ||
        'https://sso.jurunilai.com?signout=Y';
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const decodeJWT = (token: string) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(window.atob(base64));
      return payload;
    } catch (error) {
      console.error('Error decoding JWT:', error);
      return null;
    }
  };

  const handleSSOHomepageClick = async () => {
    const SSOToken = storage.getItem('sso_token') as string;
    const decodedToken = decodeJWT(SSOToken);
    const sso_user_id = decodedToken.userId;
    const sso_username = decodedToken.username;
    let token = '';

    const result = await getAccessTokenByApp(
      sso_username,
      'SSO',
      1,
      sso_user_id
    );
    //console.log('handleSSOHomepageClick result', result);
    if (result.status != 'error') {
      token = result.data.token;
      //Redirect to application
      //fix redirect
      let url_link;
      const isDevelopment = process.env.NEXT_PUBLIC_APP_ENV === 'development' || process.env.NODE_ENV === 'development'
      const isProduction = process.env.NEXT_PUBLIC_APP_ENV === 'production' || process.env.NODE_ENV === 'production'
      if (window.location.hostname === 'localhost') {
        url_link = 'http://localhost:3000/sso?token=' + token;
      }    
      else if (isDevelopment || isProduction) {
        url_link = process.env.NEXT_PUBLIC_SSO_URL + token;
      }
      else {
        url_link = result.data.modulePath + "?token=" + token;
      }

      const url = new URL(url_link);
      window.location.href = url.toString();
    } else {
      alert(
        'Failed to return to SSO Module. Please contact System Administrator.'
      );
      return;
    }
  };

  const handleProfileClick = () => {
    setDropdownOpen(false);
    router.push('/user/profile');
  };

  const handleChangePasswordClick = () => {
    setDropdownOpen(false);
    router.push('/user/change-password');
  };

  const handleMarkAsRead = async (notification: any) => {
    if (userDetails?.employee_id) {
      await notificationStore.markNotificationAsRead(
        notification.id,
        Number(userDetails.employee_id)
      );
    }
  };

  const handleNotificationClick = (notification: any) => {
    handleMarkAsRead(notification);
    setNotificationOpen(false);
    if (
      notification.related_entity_id &&
      notification.notification_type !== 'leave_request_rejected'
    ) {
      const route = notification.message.includes('Your')
        ? `/user/leave-status?id=${notification.related_entity_id}`
        : `/user/leave-approval?id=${notification.related_entity_id}`;
      router.push(route);
    }
  };

  // Handle module navigation
  const handleModuleClick = async (module: AllowedModule) => {
    if (appLinkBusy !== null) return;
    const SSOToken = storage.getItem('sso_token') as string;
    const decodedToken = decodeJWT(SSOToken);
    const sso_user_id = decodedToken?.userId;
    const sso_username = decodedToken?.username;

    if (!sso_user_id || !sso_username) {
      alert('Unable to authenticate. Please refresh and try again.');
      return;
    }

    setAppLinkBusy(module.module_id);
    try {
      const result = await getAccessTokenByApp(
        sso_username,
        module.module_name,
        module.module_id,
        sso_user_id
      );

      if (result.status !== 'error') {
        const token = result.data.token;
        const decodedAccessToken = decodeJWT(token);
        const sessionId = decodedAccessToken?.sessionId;
        let url_link: string;

        switch (module.module_id) {
          case 1: // SSO
            url_link = `${process.env.NEXT_PUBLIC_SSO_URL}${sessionId}`;
            break;
          case 2: // HRIS
            url_link = `${process.env.NEXT_PUBLIC_HRIS_URL}${sessionId}`;
            break;
          case 3: // TRAX
            url_link = `${process.env.NEXT_PUBLIC_TRAX_URL}${sessionId}`;
            break;
          case 4: // VINEX
            url_link = `${process.env.NEXT_PUBLIC_VINEX_URL}${sessionId}`;
            break;
          case 5: // RC
            url_link = `${process.env.NEXT_PUBLIC_RC_URL}${sessionId}`;
            break;
          default:
            url_link = result.data.modulePath + '?token=' + token;
        }

        //console.log("Navigating to:", url_link);
        window.open(new URL(url_link).toString(), '_blank', 'noopener,noreferrer');
      } else {
        alert(`Failed to navigate to ${module.module_name}. Please contact System Administrator.`);
      }
    } catch (err) {
      console.error('Failed to open application:', err);
    } finally {
      setAppLinkBusy(null);
    }
  };

  const userFullName = userDetails
    ? `${userDetails.first_name} ${userDetails.last_name}`
    : 'User';

  const userInitial = userDetails?.first_name?.charAt(0) || 'U';

  return (
    <header
      className={cn(
        'fixed right-0 top-0 z-20 flex h-[56px] items-center gap-4 border-b border-[var(--color-border)] bg-white px-4 transition-all duration-200',
        isCollapsed ? 'left-16' : 'left-[220px]',
        'max-lg:left-0'
      )}
    >
      {/* Hamburger */}
      <button
        onClick={() => {
          toggle();
          toggleMobile();
        }}
        className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Application Quick Links */}
      {!modulesLoading && allowedModules.length > 0 && (
        <div className="hidden sm:flex items-center gap-0.5 border-l border-[var(--color-border)] pl-3">
          <span className="mr-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400 select-none">Apps</span>
          {allowedModules.map((module) => {
            const colors = MODULE_COLOR_MAP[module.module_name];
            const isLoading = appLinkBusy === module.module_id;
            return (
              <button
                key={module.module_id}
                onClick={() => handleModuleClick(module)}
                disabled={appLinkBusy !== null}
                title={module.module_name}
                style={colors ? {
                  '--app-bg': colors.bg,
                  '--app-ring': colors.ring,
                } as React.CSSProperties : undefined}
                className={cn(
                  'group relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all duration-150',
                  'border border-transparent hover:border-[var(--app-ring,#e2e8f0)]',
                  'bg-[var(--color-surface-secondary)] hover:bg-[color-mix(in_srgb,var(--app-bg,#64748b)_8%,white)]',
                  'text-slate-500 hover:text-[var(--app-bg,#0f172a)]',
                  'disabled:opacity-40 disabled:cursor-not-allowed',
                  isLoading && 'opacity-70'
                )}
              >
                {isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <span
                    className="flex h-4 w-4 items-center justify-center rounded text-[9px] font-bold text-white leading-none shrink-0"
                    style={colors ? { backgroundColor: colors.bg } : { backgroundColor: '#64748b' }}
                  >
                    {module.module_name.charAt(0)}
                  </span>
                )}
                <span>{module.module_name}</span>
                {/* Active dot indicator on hover */}
                <span
                  className="absolute bottom-0.5 left-1/2 h-0.5 w-0 -translate-x-1/2 rounded-full transition-all duration-150 group-hover:w-4"
                  style={colors ? { backgroundColor: colors.bg } : undefined}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Page title */}
      {title && (
        <h1 className="text-sm font-semibold text-[var(--color-text-primary)] hidden sm:block">
          {title}
        </h1>
      )}

      <div className="flex-1" />

      {/* Width toggle button */}
      <button
        onClick={toggleFullWidth}
        title={isFullWidth ? 'Collapse to fixed width' : 'Expand to full width'}
        className="hidden lg:flex items-center justify-center rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
      >
        {isFullWidth ? (
          <Minimize2 className="h-5 w-5" />
        ) : (
          <Maximize2 className="h-5 w-5" />
        )}
      </button>

      {/* Notifications */}
      <div className="relative" ref={notificationRef}>
        <button
          onClick={() => setNotificationOpen(!notificationOpen)}
          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          title="Notifications"
        >
          <Bell className="h-5 w-5" />
          {totalNotificationCount > 0 && (
            <span className="absolute top-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
              {totalNotificationCount > 9 ? '9+' : totalNotificationCount}
            </span>
          )}
        </button>

        {/* Notifications Dropdown */}
        {notificationOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 rounded-lg border border-[var(--color-border)] bg-white shadow-lg z-50 flex flex-col max-h-96">
          <div className="border-b border-[var(--color-border)] px-4 py-3 flex-shrink-0">
            <p className="text-sm font-semibold text-slate-900">Notifications</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {notifications.length === 0 && pendingLeaveApplications.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <p>No notifications</p>
              </div>
            ) : (
              <div className="divide-y">
                {notifications.slice(0, 5).map((notification) => (
                  <div
                    key={`notif-${notification.id}`}
                    className={`p-4 hover:bg-slate-50 cursor-pointer transition-colors ${
                      notification.read_at === null ? 'bg-blue-50/50' : ''
                    }`}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {notification.title}
                        </p>
                        <p className="text-sm text-slate-600">
                          {notification.message}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(notification.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {pendingLeaveApplications.slice(0, 5).map((application) => (
                  <div
                    key={`leave-${application.id}`}
                    className="p-4 hover:bg-slate-50 cursor-pointer transition-colors"
                    onClick={() => {
                      setNotificationOpen(false);
                      router.push(`/user/leave-approval?id=${application.id}`);
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {application.employee_name}
                        </p>
                        <p className="text-sm text-slate-600">
                          Requested {application.leave_type_name}
                        </p>
                        <p className="text-xs text-slate-500">Leave Approval</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {totalNotificationCount > 0 && (
            <div className="border-t border-[var(--color-border)] p-2 flex-shrink-0">
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => {
                  setNotificationOpen(false);
                  router.push('/user/notifications');
                }}
              >
                View all notifications
              </Button>
            </div>
          )}
        </div>
      )}
      </div>

      {/* User menu */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-slate-100"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-brand-blue-dark)] text-xs font-bold text-white">
            {userInitial}
          </div>
          <span className="hidden text-sm font-medium text-slate-700 sm:inline">
            {userDetails?.first_name || 'User'}
          </span>
          <ChevronDown
            className={cn('h-3 w-3 text-slate-400 transition-transform', dropdownOpen && 'rotate-180')}
          />
        </button>

        {/* Dropdown menu */}
        {dropdownOpen && (
          <div className="absolute right-0 top-full mt-2 w-56 rounded-lg border border-[var(--color-border)] bg-white shadow-lg">
            {/* User info */}
            <div className="border-b border-[var(--color-border)] px-4 py-3">
              <p className="text-sm font-semibold text-slate-900">{userFullName}</p>
              <p className="text-xs text-slate-500">{userDetails?.email || 'user@example.com'}</p>
              {userDetails?.employee_no && (
                <p className="text-xs text-slate-500 mt-1">
                  ID: {userDetails.employee_no}
                </p>
              )}
            </div>

            {/* Menu items */}
            <div className="py-1">
              <button onClick={handleSSOHomepageClick} className="flex w-full items-center gap-3 px-4 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50">
                <LayoutGrid className="h-4 w-4 text-slate-400" />
                <span>Homepage</span>
              </button>
              <button onClick={handleProfileClick} className="flex w-full items-center gap-3 px-4 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50">
                <User className="h-4 w-4 text-slate-400" />
                <span>Profile</span>
              </button>
              {/* <button onClick={handleChangePasswordClick} className="flex w-full items-center gap-3 px-4 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50">
                <LockKeyhole className="h-4 w-4 text-slate-400" />
                <span>Change Password</span>
              </button> */}
            </div>

            {/* Divider */}
            <div className="border-t border-[var(--color-border)]" />

            {/* Logout */}
            <div className="py-1">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-600 transition-colors hover:bg-red-50"
              >
                <LogOut className="h-4 w-4 text-red-500" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
