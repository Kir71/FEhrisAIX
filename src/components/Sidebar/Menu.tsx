'use client';

import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileBarChartIcon as FileChartColumnIncreasing,
  CalendarDays,
  Bolt,
  ChevronDown,
  ChevronRight,
  MonitorIcon as MonitorCog,
  Database,
  UserRound,
  HandCoins,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const menuItems = [
  {
    title: 'Home',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    title: 'Setting',
    href: '/setting',
    icon: Bolt,
  },
  {
    title: 'Configuration',
    href: '/configuration',
    icon: MonitorCog,
    children: [
      {
        title: 'Users Management',
        href: '/configuration/user-management',
        icon: UserRound,
      },
      {
        title: 'Client Management',
        href: '/configuration/client-management',
        icon: Database,
      },
    ],
  },
];

const Menu = () => {
  const pathName = usePathname();
  const [activeMenu, setActiveMenu] = useState('');
  const [urlPrefix, setUrlPrefix] = useState('');
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);

  const allowedMenuItems = menuItems.filter((item) => {
    // Show all other items for ADMIN and SA
    return true;
  });

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    setUrlPrefix(`/${prefix}`);

    const path = pathName.replace(`/${prefix}`, '') || '/';
    setActiveMenu(path);

    allowedMenuItems.forEach((item) => {
      if (item.children) {
        const hasActiveChild = item.children.some(
          (child) => child.href === path
        );
        if (hasActiveChild && !expandedMenus.includes(item.href)) {
          setExpandedMenus((prev) => [...prev, item.href]);
        }
      }
    });
  }, [pathName, allowedMenuItems]);

  const toggleMenu = (href: string) => {
    setExpandedMenus((prev) =>
      prev.includes(href)
        ? prev.filter((item) => item !== href)
        : [...prev, href]
    );
  };

  const isParentActive = (item: any) => {
    if (item.children) {
      return item.children.some((child: any) => child.href === activeMenu);
    }
    return false;
  };

  return (
    <div className="mt-4 text-sm">
      <div className="flex flex-col gap-2">
        <span className="hidden lg:block text-gray-500 font-medium my-2 px-4">
          Main Menu
        </span>
        {allowedMenuItems.map((item, index) => {
          const fullUrl =
            urlPrefix === '/' ? item.href : `${urlPrefix}${item.href}`;
          const isActive = activeMenu === item.href;
          const isExpanded = expandedMenus.includes(item.href);
          const hasActiveChild = isParentActive(item);

          return (
            <div key={index}>
              {/* Parent Menu Item */}
              {item.children ? (
                <div
                  onClick={() => toggleMenu(item.href)}
                  className={`flex items-center justify-center lg:justify-between gap-4 py-2 cursor-pointer ${
                    isActive || hasActiveChild ? 'bg-gray-200' : ''
                  } xs:justify-center mx-4 px-2 hover:bg-gray-300 rounded-md`}
                >
                  <div className="flex items-center gap-4">
                    {item.icon && (
                      <item.icon
                        size={18}
                        color={isActive || hasActiveChild ? '#3863C6' : 'black'}
                      />
                    )}
                    <span className="hidden lg:block font-medium">
                      {item.title}
                    </span>
                  </div>
                  <div className="hidden lg:block">
                    {isExpanded ? (
                      <ChevronDown size={16} />
                    ) : (
                      <ChevronRight size={16} />
                    )}
                  </div>
                </div>
              ) : (
                <Link
                  href={fullUrl}
                  className={`flex items-center justify-center lg:justify-start gap-4 py-2 ${
                    isActive ? 'bg-gray-200' : ''
                  } xs:justify-center mx-4 px-2 hover:bg-gray-300 rounded-md`}
                >
                  {item.icon && (
                    <item.icon
                      size={18}
                      color={isActive ? '#3863C6' : 'black'}
                    />
                  )}
                  <span className="hidden lg:block font-medium">
                    {item.title}
                  </span>
                </Link>
              )}

              {/* Child Menu Items */}
              {item.children && isExpanded && (
                <div className="ml-6 mt-1 hidden lg:block">
                  {item.children.map((child, childIndex) => {
                    const childFullUrl =
                      urlPrefix === '/'
                        ? child.href
                        : `${urlPrefix}${child.href}`;
                    const isChildActive = activeMenu === child.href;

                    return (
                      <Link
                        key={childIndex}
                        href={childFullUrl}
                        className={`flex items-center gap-4 py-2 px-2 ml-4 ${
                          isChildActive ? 'bg-blue-50 ' : ''
                        } hover:bg-gray-100 rounded-md`}
                      >
                        {child.icon && (
                          <child.icon
                            size={16}
                            color={isChildActive ? '#3863C6' : '#6B7280'}
                          />
                        )}
                        <span className="font-medium text-gray-700">
                          {child.title}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Menu;
