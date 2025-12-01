'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Bell,
  ChevronDown,
  LogOut,
  PanelLeft,
  LayoutGrid,
  Calendar,
  Clock,
  X,
  CheckCheck,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { usePathname, useRouter } from 'next/navigation';
import { useMenuStore } from '@/lib/stores/menu';
import storage from '../utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';
import { toast } from 'sonner';
import { useSubordinateLeaveApplicationsStore } from '@/lib/stores/leave-approval/subordinate-leave-applications-store';
import { format, formatDistanceToNow } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useNotificationStore } from '@/lib/stores/employee/notifications-store';

const domain = process.env.NEXT_PUBLIC_APP_URL;
const prodURLAuth = domain + '/auth/';

const menuItems = [
  {
    title: 'Admin',
    href: '/admin',
    children: [
      {
        title: 'Add Employee',
        href: '/admin/add-employee',
      },
      {
        title: 'Employee',
        href: '/admin/employee',
      },
      {
        title: 'HR Configuration',
        href: '/admin/hr-configuration',
        children: [
          {
            title: 'Company',
            href: '/admin/hr-configuration/company',
          },
          {
            title: 'Region',
            href: '/admin/hr-configuration/region',
          },
          {
            title: 'Branch',
            href: '/admin/hr-configuration/branch',
          },
          {
            title: 'Department',
            href: '/admin/hr-configuration/department',
          },
          {
            title: 'Division',
            href: '/admin/hr-configuration/division',
          },
          {
            title: 'Leave Status',
            href: '/admin/hr-configuration/leave-status',
          },
          {
            title: 'Leave Entitlement',
            href: '/admin/hr-configuration/leave-entitlement',
          },
          {
            title: 'Leave Types',
            href: '/admin/hr-configuration/leave-types',
          },
          {
            title: 'Work Model',
            href: '/admin/hr-configuration/work-model',
          },
          {
            title: 'Policies',
            href: '/admin/hr-configuration/policies',
          },
          {
            title: 'Calendar Maintenance',
            href: '/admin/hr-configuration/calendar-maintenance',
          },
        ],
      },
    ],
  },
  {
    title: 'Setting',
    href: '/setting',
  },
];

const findPageTitle = (pathname: string): string => {
  const findInItems = (items: any[], path: string): string | null => {
    for (const item of items) {
      if (item.href === path) {
        return item.title;
      }
      if (item.children) {
        const found = findInItems(item.children, path);
        if (found) return found;
      }
    }
    return null;
  };

  return findInItems(menuItems, pathname) || '';
};

// Helper function to decode JWT token
export function decodeJWT(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(base64));
    return payload;
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}

export async function getAccessTokenByApp(
  username: string,
  app: string,
  app_id: number,
  sso_user_id: string
) {
  const SSOToken = storage.getItem('sso_token');
  //console.log("getAccessTokenByApp prodURLAuth",prodURLAuth)

  const axiosInstance = axios.create({
    baseURL: prodURLAuth,
    headers: {
      Authorization: `Bearer ${SSOToken}`,
      'Content-Type': 'application/json',
    },
  });

  try {
    const payload = Object.fromEntries(
      Object.entries({
        username: username,
        app: app,
        app_id: app_id,
        sso_user_id: sso_user_id,
        ssoToken: SSOToken,
      }).filter(([_, value]) => value !== undefined)
    );

    //console.log('getAccessTokenByApp payload', payload);

    const url = 'access-token-by-app';
    const response = await axiosInstance.post(url, payload);

    return { status: 'ok', data: response.data };
  } catch (error: any) {
    return {
      status: 'error',
      errorMsg: error?.message || 'An unknown error occurred',
    };
  }
}

const Navbar = () => {
  const router = useRouter();
  const pathName = usePathname();
  const [urlPath, setUrlPath] = useState('');
  const { logout } = useAuthStore();
  const getUserProfileInfo = useAuthStore((state) => state.userProfile?.[0]);
  const userDetails = useAuthStore((state) => state.userDetails);
  const [urlPrefix, setUrlPrefix] = useState('');
  const [pageTitle, setPageTitle] = useState('Dashboard');
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationDialogOpen, setNotificationDialogOpen] = useState(false);
  const [rejectionDialogOpen, setRejectionDialogOpen] = useState(false);
  const [selectedRejection, setSelectedRejection] = useState<any>(null);
  const { leaveApplications, getSubordinateLeaveApplications } =
    useSubordinateLeaveApplicationsStore();
  const notificationStore = useNotificationStore();
  const { notifications, unreadCount, loading } = notificationStore;

  const pendingLeaveApplications = leaveApplications.filter((app) =>
    app.status_name.toLowerCase().includes('pending')
  );

  const totalNotificationCount =
    pendingLeaveApplications.length + notifications.length;

  useEffect(() => {
    if (userDetails?.employee_id) {
      getSubordinateLeaveApplications(Number(userDetails.employee_id));
      notificationStore.getNotifications(Number(userDetails.employee_id));
      notificationStore.getUnreadCount(Number(userDetails.employee_id));
    }
  }, [userDetails?.employee_id, getSubordinateLeaveApplications]);

  const handleMarkAsRead = async (notification: any) => {
    if (userDetails?.employee_id) {
      const response = await notificationStore.markNotificationAsRead(
        notification.id,
        Number(userDetails.employee_id)
      );

      // If notification type is leave_request_rejected, open rejection dialog
      if (
        response.ok &&
        notification.notification_type === 'leave_request_rejected'
      ) {
        const data = response.data?.data?.notification;
        if (data) {
          setSelectedRejection(data);
          setRejectionDialogOpen(true);
        }
      }
    }
  };

  const handleMarkAllAsRead = async () => {
    if (userDetails?.employee_id) {
      await notificationStore.markAllAsRead(Number(userDetails.employee_id));
    }
  };

  const handleDeleteNotification = async (notification_id: number) => {
    if (userDetails?.employee_id) {
      await notificationStore.deleteNotification(
        notification_id,
        Number(userDetails.employee_id)
      );
      // Refresh notifications after delete
      notificationStore.getNotifications(Number(userDetails.employee_id));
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
      let url_link;
      if (window.location.hostname === 'localhost') {
        url_link = 'http://localhost:3000/auth?token=' + token;
      } else {
        url_link = result.data.modulePath + '?token=' + token;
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

  const handleLogOut = async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      logout();
      toast.success('Successfully Logout. Redirecting...');
      window.location.href =
        process.env.NEXT_PUBLIC_SIGNOUT_URL ||
        'https://sso.jurunilai.com?signout=Y';
    } catch (error) {
      toast.error('Uh oh! Something went wrong.');
    }
  };

  const toggleSidebar = useMenuStore((state) => state.toggleSidebar);

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    const path = pathName.replace(`/${prefix}`, '') || '/';
    setUrlPath(path);
    setUrlPrefix(prefix);

    setPageTitle(findPageTitle(pathName));
  }, [pathName, urlPrefix]);

  return (
    <>
      <div className="flex items-center justify-between p-4 ">
        {/* Title Menu */}
        <div
          className="flex items-center cursor-pointer mr-4"
          onClick={toggleSidebar}
        >
          <PanelLeft size={18} />
        </div>
        <div className="hidden md:flex ">
          <h1 className="text-lg font-medium w-[200px]">{pageTitle}</h1>
        </div>
        {/* Notification Icon, Quick Link and User */}
        <div className="flex items-center gap-6 justify-end w-full">
          <div className="bg-white rounded-full w-7 h-7 flex items-center justify-center cursor-pointer">
            <Popover open={notificationOpen} onOpenChange={setNotificationOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="relative bg-transparent">
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                    >
                      {unreadCount}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-96 p-0" align="end">
                <div className="flex items-center justify-between p-4 border-b">
                  <h3 className="font-semibold text-lg">Notifications</h3>
                  {totalNotificationCount > 0 && (
                    <Badge variant="secondary">
                      {totalNotificationCount} total
                    </Badge>
                  )}
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                  {totalNotificationCount === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      <Bell className="mx-auto h-12 w-12 mb-2 opacity-20" />
                      <p>No new notifications</p>
                    </div>
                  ) : (
                    <div className="divide-y">
                      {pendingLeaveApplications
                        .slice(0, 2)
                        .map((application) => (
                          <div
                            key={`leave-${application.id}`}
                            className="p-4 hover:bg-accent cursor-pointer transition-colors"
                            onClick={() => {
                              setNotificationOpen(false);
                              router.push(
                                `/user/leave-approval?id=${application.id}`
                              );
                            }}
                          >
                            <div className="flex items-start gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarFallback>
                                  {application.employee_name
                                    .split(' ')
                                    .map((n: string) => n[0])
                                    .join('')
                                    .slice(0, 2)
                                    .toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 space-y-1">
                                <p className="text-sm font-medium leading-none">
                                  {application.employee_name}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  Requested {application.leave_type_name}
                                </p>
                                <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                                  <div className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    <span>
                                      {format(
                                        new Date(application.start_date),
                                        'MMM dd'
                                      )}{' '}
                                      -{' '}
                                      {format(
                                        new Date(application.end_date),
                                        'MMM dd'
                                      )}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    <span>{application.total_days} days</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      {notifications.slice(0, 3).map((notification) => (
                        <div
                          key={`notif-${notification.id}`}
                          className={`p-4 hover:bg-accent cursor-pointer transition-colors ${
                            notification.read_at === null ? 'bg-blue-50/50' : ''
                          }`}
                          onClick={() => {
                            handleMarkAsRead(notification);
                            setNotificationOpen(false);
                            if (
                              notification.related_entity_id &&
                              notification.notification_type !==
                                'leave_request_rejected'
                            ) {
                              router.push(
                                `/user/leave-approval?id=${notification.related_entity_id}`
                              );
                            }
                          }}
                        >
                          <div className="flex items-start gap-3">
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium leading-none">
                                  {notification.title}
                                </p>
                                {notification.read_at === null && (
                                  <Badge
                                    variant="default"
                                    className="h-2 w-2 p-0 rounded-full"
                                  />
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {notification.message}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatDistanceToNow(
                                  new Date(notification.created_at),
                                  { addSuffix: true }
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {totalNotificationCount > 0 && (
                  <div className="p-2 border-t">
                    <Button
                      variant="ghost"
                      className="w-full"
                      onClick={() => {
                        setNotificationOpen(false);
                        setNotificationDialogOpen(true);
                      }}
                    >
                      View all notifications
                    </Button>
                  </div>
                )}
              </PopoverContent>
            </Popover>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center focus:outline-none rounded-full mr-2">
              <Avatar className="cursor-pointer">
                <AvatarFallback>
                  {getUserProfileInfo?.username &&
                    `${getUserProfileInfo.username.slice(0, 2)}`}
                </AvatarFallback>
              </Avatar>
              <ChevronDown className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleSSOHomepageClick()}>
                <LayoutGrid className="h-4 w-4" /> Homepage
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => {
                  handleLogOut();
                }}
              >
                <LogOut className="h-4 w-4" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Dialog
        open={notificationDialogOpen}
        onOpenChange={setNotificationDialogOpen}
      >
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>All Notifications</span>
              {totalNotificationCount > 0 && (
                <Button variant="ghost" size="sm" onClick={handleMarkAllAsRead}>
                  <CheckCheck className="h-4 w-4 mr-2" />
                  Mark all as read
                </Button>
              )}
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="all">
                All ({totalNotificationCount})
              </TabsTrigger>
              <TabsTrigger value="approvals">
                Leave Approvals ({pendingLeaveApplications.length})
              </TabsTrigger>
              <TabsTrigger value="system">
                System ({notifications.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all">
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-4">
                  {pendingLeaveApplications.map((application) => (
                    <div
                      key={`leave-${application.id}`}
                      className="p-4 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                      onClick={() => {
                        setNotificationDialogOpen(false);
                        router.push(
                          `/user/leave-approval?id=${application.id}`
                        );
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback>
                            {application.employee_name
                              .split(' ')
                              .map((n: string) => n[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">
                              {application.employee_name}
                            </p>
                            <Badge variant="outline">Leave Approval</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Requested {application.leave_type_name}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>
                                {format(
                                  new Date(application.start_date),
                                  'MMM dd, yyyy'
                                )}{' '}
                                -{' '}
                                {format(
                                  new Date(application.end_date),
                                  'MMM dd, yyyy'
                                )}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{application.total_days} days</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {notifications.map((notification) => (
                    <div
                      key={`notif-${notification.id}`}
                      className={`p-4 border rounded-lg transition-colors ${
                        notification.read_at === null
                          ? 'bg-blue-50/50 border-blue-200'
                          : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium">
                                {notification.title}
                              </p>
                              {notification.read_at === null && (
                                <Badge
                                  variant="default"
                                  className="h-2 w-2 p-0 rounded-full"
                                />
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="capitalize">
                                {notification.notification_type.replace(
                                  /_/g,
                                  ' '
                                )}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteNotification(notification.id);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {notification.message}
                          </p>
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(
                                new Date(notification.created_at),
                                { addSuffix: true }
                              )}
                            </p>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleMarkAsRead(notification)}
                              >
                                Mark as read
                              </Button>
                              {notification.related_entity_id && (
                                <Button
                                  variant="default"
                                  size="sm"
                                  onClick={() => {
                                    handleMarkAsRead(notification);
                                    if (
                                      notification.notification_type !==
                                      'leave_request_rejected'
                                    ) {
                                      setNotificationDialogOpen(false);
                                      router.push(
                                        `/user/leave-approval?id=${notification.related_entity_id}`
                                      );
                                    }
                                  }}
                                >
                                  View Details
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {totalNotificationCount === 0 && (
                    <div className="p-8 text-center text-muted-foreground">
                      <Bell className="mx-auto h-12 w-12 mb-2 opacity-20" />
                      <p>No notifications</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="approvals">
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-4">
                  {pendingLeaveApplications.map((application) => (
                    <div
                      key={application.id}
                      className="p-4 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                      onClick={() => {
                        setNotificationDialogOpen(false);
                        router.push(
                          `/user/leave-approval?id=${application.id}`
                        );
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback>
                            {application.employee_name
                              .split(' ')
                              .map((n: string) => n[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-2">
                          <p className="text-sm font-medium">
                            {application.employee_name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Requested {application.leave_type_name}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>
                                {format(
                                  new Date(application.start_date),
                                  'MMM dd, yyyy'
                                )}{' '}
                                -{' '}
                                {format(
                                  new Date(application.end_date),
                                  'MMM dd, yyyy'
                                )}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{application.total_days} days</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {pendingLeaveApplications.length === 0 && (
                    <div className="p-8 text-center text-muted-foreground">
                      <Bell className="mx-auto h-12 w-12 mb-2 opacity-20" />
                      <p>No pending leave approvals</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="system">
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-4">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 border rounded-lg transition-colors ${
                        notification.read_at === null
                          ? 'bg-blue-50/50 border-blue-200'
                          : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium">
                                {notification.title}
                              </p>
                              {notification.read_at === null && (
                                <Badge
                                  variant="default"
                                  className="h-2 w-2 p-0 rounded-full"
                                />
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="capitalize">
                                {notification.notification_type.replace(
                                  /_/g,
                                  ' '
                                )}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteNotification(notification.id);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {notification.message}
                          </p>
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(
                                new Date(notification.created_at),
                                { addSuffix: true }
                              )}
                            </p>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleMarkAsRead(notification)}
                              >
                                Mark as read
                              </Button>
                              {notification.related_entity_id && (
                                <Button
                                  variant="default"
                                  size="sm"
                                  onClick={() => {
                                    handleMarkAsRead(notification);
                                    if (
                                      notification.notification_type !==
                                      'leave_request_rejected'
                                    ) {
                                      setNotificationDialogOpen(false);
                                      router.push(
                                        `/user/leave-approval?id=${notification.related_entity_id}`
                                      );
                                    }
                                  }}
                                >
                                  View Details
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {notifications.length === 0 && (
                    <div className="p-8 text-center text-muted-foreground">
                      <Bell className="mx-auto h-12 w-12 mb-2 opacity-20" />
                      <p>No system notifications</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectionDialogOpen} onOpenChange={setRejectionDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader className="space-y-3">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl font-semibold">
                Leave Request Details
              </DialogTitle>
              <Badge variant="destructive" className="flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                Rejected
              </Badge>
            </div>
          </DialogHeader>

          {selectedRejection && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Message</p>
                <div className="p-3 rounded-md bg-muted">
                  <p className="text-sm">{selectedRejection.message}</p>
                </div>
              </div>

              <Separator />

              {selectedRejection.metadata?.approver_name && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Rejected By</p>
                  <p className="text-base font-medium">
                    {selectedRejection.metadata.approver_name}
                  </p>
                </div>
              )}

              {selectedRejection.metadata?.rejection_reason && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-destructive">
                      Rejection Reason
                    </p>
                    <div className="p-4 rounded-md bg-red-50 border border-red-200">
                      <p className="text-sm text-red-900">
                        {selectedRejection.metadata.rejection_reason}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="flex justify-end pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => setRejectionDialogOpen(false)}
              className="min-w-[100px]"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Separator className="bg-gray-200" />
    </>
  );
};

export default Navbar;
