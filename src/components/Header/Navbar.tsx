'use client';

import { useEffect, useState } from 'react';
import { Bell, ChevronDown, LogOut, PanelLeft, LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { usePathname, useRouter } from 'next/navigation';
import { useMenuStore } from '@/lib/stores/menu';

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
            title: 'Leave Types',
            href: '/admin/hr-configuration/leave-types',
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
) {}

const Navbar = () => {
  const router = useRouter();
  const pathName = usePathname();
  const [urlPath, setUrlPath] = useState('');
  const [urlPrefix, setUrlPrefix] = useState('');
  const [pageTitle, setPageTitle] = useState('Dashboard');

  const handleSSOHomepageClick = async () => {};

  const handleAddNewCase = async () => {};

  const handleAddNewUser = () => {};

  const handleLogOut = async () => {};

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
            <Button variant="outline">
              <Bell size={20} />
            </Button>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center focus:outline-none rounded-full mr-2">
              <Avatar className="cursor-pointer">
                <AvatarFallback></AvatarFallback>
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
