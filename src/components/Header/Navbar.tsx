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
import { format } from 'date-fns';

const domain = process.env.NEXT_PUBLIC_APP_URL;
const prodURLAuth = domain + 'auth/';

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
  const { leaveApplications, getSubordinateLeaveApplications } =
    useSubordinateLeaveApplicationsStore();

  const pendingLeaveApplications = leaveApplications.filter((app) =>
    app.status_name.toLowerCase().includes('pending')
  );

  useEffect(() => {
    if (userDetails?.employee_id) {
      getSubordinateLeaveApplications(Number(userDetails.employee_id));
    }
  }, [userDetails?.employee_id, getSubordinateLeaveApplications]);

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
                  {pendingLeaveApplications.length > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                    >
                      {pendingLeaveApplications.length}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-96 p-0" align="end">
                <div className="flex items-center justify-between p-4 border-b">
                  <h3 className="font-semibold text-lg">Notifications</h3>
                  {pendingLeaveApplications.length > 0 && (
                    <Badge variant="secondary">
                      {pendingLeaveApplications.length} pending
                    </Badge>
                  )}
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                  {pendingLeaveApplications.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      <Bell className="mx-auto h-12 w-12 mb-2 opacity-20" />
                      <p>No pending leave approvals</p>
                    </div>
                  ) : (
                    <div className="divide-y">
                      {pendingLeaveApplications
                        .slice(0, 4)
                        .map((application) => (
                          <div
                            key={application.id}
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
                                    .map((n) => n[0])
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
                    </div>
                  )}
                </div>
                {pendingLeaveApplications.length > 0 && (
                  <div className="p-2 border-t">
                    <Button
                      variant="ghost"
                      className="w-full"
                      onClick={() => {
                        setNotificationOpen(false);
                        router.push('/user/leave-approval');
                      }}
                    >
                      View all approvals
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
      <Separator className="bg-gray-200" />
    </>
  );
};

export default Navbar;
