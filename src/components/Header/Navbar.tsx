'use client';

import { useEffect, useState } from 'react';
import {
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  LogOut,
  PanelLeft,
  PlusIcon,
  Settings,
  User,
  LayoutGrid,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useMenuStore } from '@/lib/stores/menu';

const domain = process.env.NEXT_PUBLIC_APP_URL;
const prodURLAuth = domain + '/auth/';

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
          <h1 className="text-lg font-medium w-[200px]">
            {urlPath == '/' ? 'Dashboard' : <></>}
            {urlPath == '/add-employee' ? 'Add Employee' : <></>}
            {urlPath == '/valuation' ? 'Valuation' : <></>}
            {urlPath.startsWith('/case-detail') && 'Case Detail'}
            {urlPath == '/setting' ? 'Setting' : <></>}
            {urlPath.includes('/configuration') && 'Configuration'}
          </h1>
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
