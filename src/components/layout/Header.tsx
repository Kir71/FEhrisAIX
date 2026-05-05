'use client';

import { useState, useRef, useEffect } from 'react';
import { Menu, ChevronDown, LogOut, User, LockKeyhole, Maximize2, Minimize2, Bell, LayoutGrid } from 'lucide-react';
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
import Image from 'next/image';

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
      router.push('/sso/');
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

  // Get icon filename for a module
  const getModuleIcon = (moduleCode: string): string => {
    const iconMap: { [key: string]: string } = {
      'SSO_APP': 'sso_icon.png',
      'TRAX_APP': 'trax_icon.png',
      'VINEX_APP': 'vinex_icon.png',
      'RC_APP': 'rc_icon.png',
    };
    return iconMap[moduleCode] || 'sso_icon.png';
  };

  // Handle module navigation
  const handleModuleClick = async (module: AllowedModule) => {
    const SSOToken = storage.getItem('sso_token') as string;
    const decodedToken = decodeJWT(SSOToken);
    const sso_user_id = decodedToken?.userId;
    const sso_username = decodedToken?.username;

    if (!sso_user_id || !sso_username) {
      alert('Unable to authenticate. Please refresh and try again.');
      return;
    }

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

      // Route based on module ID using environment variables
      switch (module.module_id) {
        case 1: // SSO
          url_link = `${process.env.NEXT_PUBLIC_SSO_URL}${token}`;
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

      window.open(new URL(url_link).toString(), '_blank', 'noopener,noreferrer');
    } else {
      alert(
        `Failed to navigate to ${module.module_name}. Please contact System Administrator.`
      );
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

      {/* Application Logos */}
      <div className="hidden sm:flex items-center gap-2">
        {!modulesLoading && allowedModules.map((module) => (
          <button
            key={module.module_id}
            onClick={() => handleModuleClick(module)}
            title={module.module_name}
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <Image
              src={`/icon/applications/${getModuleIcon(module.module_code)}`}
              alt={module.module_name}
              width={16}
              height={16}
              className="h-4 w-4"
            />
            <span className="hidden md:inline">{module.module_name}</span>
          </button>
        ))}
      </div>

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
              <button onClick={handleChangePasswordClick} className="flex w-full items-center gap-3 px-4 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50">
                <LockKeyhole className="h-4 w-4 text-slate-400" />
                <span>Change Password</span>
              </button>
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
