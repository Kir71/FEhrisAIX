'use client';

import {
  LayoutDashboard,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  Database,
  UserRound,
  Building2,
  MapPin,
  GitBranch,
  Users,
  Layers,
  Clock,
  FileText,
  Briefcase,
  UserCog2,
  CalendarIcon as CalendarCog,
  CheckSquare,
  Megaphone,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useEmployeeRole } from '@/hooks/useRole';
import { hasRouteAccess, type RoleCode } from '@/config/route-permissions';

interface MenuItem {
  title: string;
  href?: string; // Made href optional since parent items with children don't need it
  icon?: any;
  absolutePath?: boolean;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    title: 'Home',
    href: '/user',
    icon: LayoutDashboard,
    absolutePath: true, // Always redirect to /user
  },
  {
    title: 'User',
    href: '/user',
    icon: UserRound,
    children: [
      {
        title: 'Profile',
        href: '/profile',
        icon: UserCog2,
      },
      {
        title: 'Leave',
        icon: FileText,
        children: [
          {
            title: 'Leave Status',
            href: '/leave-status',
            icon: Clock,
          },
          {
            title: 'Request Leave',
            href: '/request-leave',
            icon: FileText,
          },
          {
            title: 'Leave Approval',
            href: '/leave-approval',
            icon: CheckSquare,
          },
        ],
      },
      {
        title: 'Directory',
        href: '/directory',
        icon: Users,
      },
      {
        title: 'Staff Status',
        href: '/staff-status',
        icon: Users,
      },
      {
        title: 'Calendar',
        href: '/calendar',
        icon: UserCog2,
      },
    ],
  },
  {
    title: 'Admin',
    href: '/admin',
    icon: Briefcase,
    children: [
      {
        title: 'Add Employee',
        href: '/add-employee',
        icon: UserRound,
      },
      {
        title: 'Employee',
        href: '/admin',
        icon: Users,
        absolutePath: true, // Always redirect to /admin
      },
      {
        title: 'HR Configuration',
        href: '/hr-configuration',
        icon: BriefcaseBusiness,
        children: [
          {
            title: 'Company',
            href: '/company',
            icon: Building2,
          },
          {
            title: 'Region',
            href: '/region',
            icon: MapPin,
          },
          {
            title: 'Branch',
            href: '/branch',
            icon: GitBranch,
          },
          {
            title: 'Department',
            href: '/department',
            icon: Layers,
          },
          {
            title: 'Division',
            href: '/division',
            icon: Database,
          },
          {
            title: 'Leave Status',
            href: '/leave-status',
            icon: Clock,
          },
          {
            title: 'Leave Types',
            href: '/leave-types',
            icon: FileText,
          },
          {
            title: 'Work Model',
            href: '/work-model',
            icon: Briefcase,
          },
          {
            title: 'Policies',
            href: '/policies',
            icon: UserCog2,
          },
          {
            title: 'Calendar Maintenance',
            href: '/calendar-maintenance',
            icon: CalendarCog,
          },
          {
            title: 'Announcement',
            href: '/announcement',
            icon: Megaphone,
          },
        ],
      },
    ],
  },
];

const Menu = () => {
  const pathName = usePathname();
  const [mounted, setMounted] = useState(false);
  const [activeMenu, setActiveMenu] = useState('');
  const [urlPrefix, setUrlPrefix] = useState('');
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);

  const { employeeRole, isLoading: roleLoading } = useEmployeeRole();
  const userRoleCode = employeeRole?.role_code as RoleCode | undefined;

  const filterMenuByRole = (items: MenuItem[]): MenuItem[] => {
    return items
      .map((item) => {
        const fullUrl = item.absolutePath ? item.href : item.href;

        if (!fullUrl) {
          if (item.children) {
            const filteredChildren = filterMenuByRole(
              item.children.map((child) => ({
                ...child,
                href: child.absolutePath
                  ? child.href
                  : `${item.href || ''}${child.href || ''}`,
              }))
            );

            if (filteredChildren.length === 0) {
              return null;
            }

            return {
              ...item,
              children: filteredChildren.map((child) => {
                const originalHref =
                  child.href && item.href
                    ? child.href.replace(item.href, '')
                    : child.href || '';
                return {
                  ...child,
                  href: originalHref || child.href,
                };
              }),
            };
          }
          return item;
        }

        const hasAccess = hasRouteAccess(userRoleCode, fullUrl);

        if (item.children) {
          const filteredChildren = filterMenuByRole(
            item.children.map((child) => ({
              ...child,
              href: child.absolutePath
                ? child.href
                : `${item.href || ''}${child.href || ''}`,
            }))
          );

          if (filteredChildren.length === 0) {
            return null;
          }

          return {
            ...item,
            children: filteredChildren.map((child) => {
              const originalHref =
                child.href && item.href
                  ? child.href.replace(item.href, '')
                  : child.href || '';
              return {
                ...child,
                href: originalHref || child.href,
              };
            }),
          };
        }

        return hasAccess ? item : null;
      })
      .filter((item): item is MenuItem => item !== null);
  };

  const allowedMenuItems = roleLoading ? [] : filterMenuByRole(menuItems);

  useEffect(() => {
    setMounted(true);

    const prefix = pathName.split('/')[1];
    setUrlPrefix(`/${prefix}`);

    const pathWithoutPrefix = pathName.replace(`/${prefix}`, '') || '/';
    const path = pathWithoutPrefix.split('?')[0].split('#')[0];
    setActiveMenu(path);

    menuItems.forEach((item) => {
      if (item.children) {
        const hasActiveChild = item.children.some((child) => {
          if (child.children) {
            return child.children.some((grandchild) => {
              const grandchildFullUrl = `${item.href}${child.href || ''}${
                grandchild.href
              }`;
              return pathName === grandchildFullUrl;
            });
          }
          if (!child.href) return false;
          const childFullUrl = `${item.href}${child.href || ''}`;
          return pathName === childFullUrl;
        });
        if (hasActiveChild && item.href && !expandedMenus.includes(item.href)) {
          setExpandedMenus((prev) => [...prev, item.href as string]);
        }

        item.children.forEach((child) => {
          if (child.children) {
            const hasActiveGrandchild = child.children.some((grandchild) => {
              const grandchildFullUrl = `${item.href}${child.href || ''}${
                grandchild.href
              }`;
              return pathName === grandchildFullUrl;
            });
            if (
              hasActiveGrandchild &&
              child.href &&
              !expandedMenus.includes(child.href)
            ) {
              setExpandedMenus((prev) => [...prev, child.href as string]);
            }
          }
        });
      }
    });
  }, [pathName]);

  const toggleMenu = (href: string) => {
    setExpandedMenus((prev) =>
      prev.includes(href)
        ? prev.filter((item) => item !== href)
        : [...prev, href]
    );
  };

  const isParentActive = (item: MenuItem) => {
    if (item.children) {
      return item.children.some((child) => {
        if (child.children) {
          return child.children.some((grandchild) => {
            const grandchildFullUrl = `${item.href}${child.href || ''}${
              grandchild.href
            }`;
            return pathName === grandchildFullUrl;
          });
        }
        if (!child.href) return false;
        const childFullUrl = `${item.href}${child.href || ''}`;
        return pathName === childFullUrl;
      });
    }
    return false;
  };

  if (!mounted || roleLoading) {
    return (
      <div className="mt-4 text-sm">
        <div className="flex flex-col">
          <span className="text-gray-500 font-medium mb-3 px-4 text-xs">
            Main Menu
          </span>
          <div className="space-y-1">
            <div className="flex items-center gap-3 py-2.5 px-4 mx-2 rounded-lg text-gray-700">
              <LayoutDashboard size={18} className="text-gray-500" />
              <span className="font-medium text-sm">Home</span>
            </div>
            <div className="flex items-center gap-3 py-2.5 px-4 mx-2 rounded-lg text-gray-700">
              <UserRound size={18} className="text-gray-500" />
              <span className="font-medium text-sm">User</span>
            </div>
            <div className="flex items-center gap-3 py-2.5 px-4 mx-2 rounded-lg text-gray-700">
              <Briefcase size={18} className="text-gray-500" />
              <span className="font-medium text-sm">Admin</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 text-sm">
      <div className="flex flex-col">
        <span className="text-gray-500 font-medium mb-3 px-4 text-xs">
          Main Menu
        </span>
        <div className="space-y-1">
          {allowedMenuItems.map((item, index) => {
            const fullUrl = item.absolutePath
              ? item.href
              : item.href === '/'
              ? urlPrefix
              : item.href;
            const isActive = item.absolutePath
              ? pathName === item.href
              : activeMenu === item.href;
            const isExpanded = item.href
              ? expandedMenus.includes(item.href)
              : false;
            const hasActiveChild = isParentActive(item);

            return (
              <div key={index}>
                {item.children ? (
                  <div
                    onClick={() => toggleMenu(item.href || '')}
                    className={`flex items-center justify-between py-2.5 px-4 mx-2 cursor-pointer rounded-lg transition-all duration-200 ${
                      isActive || hasActiveChild
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {item.icon && (
                        <item.icon
                          size={18}
                          className={
                            isActive || hasActiveChild
                              ? 'text-blue-600'
                              : 'text-gray-500'
                          }
                        />
                      )}
                      <span className="font-medium text-sm">{item.title}</span>
                    </div>
                    {isExpanded ? (
                      <ChevronDown size={16} className="text-gray-400" />
                    ) : (
                      <ChevronRight size={16} className="text-gray-400" />
                    )}
                  </div>
                ) : (
                  <Link
                    href={fullUrl || ''}
                    className={`flex items-center gap-3 py-2.5 px-4 mx-2 rounded-lg transition-all duration-200 ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {item.icon && (
                      <item.icon
                        size={18}
                        className={isActive ? 'text-blue-600' : 'text-gray-500'}
                      />
                    )}
                    <span className="font-medium text-sm">{item.title}</span>
                  </Link>
                )}

                {item.children && isExpanded && (
                  <div className="ml-6 mt-1 space-y-1">
                    {item.children.map(
                      (child: MenuItem, childIndex: number) => {
                        const childHref = child.href || '';
                        const childFullUrl =
                          child.absolutePath && child.href
                            ? child.href
                            : `${item.href}${childHref}`;
                        const isChildActive = child.href
                          ? pathName === childFullUrl
                          : false;
                        const isChildExpanded =
                          expandedMenus.includes(childHref);
                        const hasActiveGrandchild = child.children
                          ? child.children.some((grandchild: MenuItem) => {
                              const grandchildFullUrl = `${item.href}${childHref}${grandchild.href}`;
                              return pathName === grandchildFullUrl;
                            })
                          : false;

                        return (
                          <div key={childIndex}>
                            {child.children ? (
                              <div
                                onClick={() => toggleMenu(childHref)}
                                className={`flex items-center justify-between py-2 px-3 mx-2 cursor-pointer rounded-md transition-all duration-200 ${
                                  isChildActive || hasActiveGrandchild
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-gray-600 hover:bg-gray-50'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  {child.icon && (
                                    <child.icon
                                      size={16}
                                      className={
                                        isChildActive || hasActiveGrandchild
                                          ? 'text-blue-600'
                                          : 'text-gray-400'
                                      }
                                    />
                                  )}
                                  <span className="font-medium text-sm">
                                    {child.title}
                                  </span>
                                </div>
                                {isChildExpanded ? (
                                  <ChevronDown
                                    size={14}
                                    className="text-gray-400"
                                  />
                                ) : (
                                  <ChevronRight
                                    size={14}
                                    className="text-gray-400"
                                  />
                                )}
                              </div>
                            ) : (
                              <Link
                                href={childFullUrl || ''}
                                className={`flex items-center gap-3 py-2 px-3 mx-2 rounded-md transition-all duration-200 ${
                                  isChildActive
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-gray-600 hover:bg-gray-50'
                                }`}
                              >
                                {child.icon && (
                                  <child.icon
                                    size={16}
                                    className={
                                      isChildActive
                                        ? 'text-blue-600'
                                        : 'text-gray-400'
                                    }
                                  />
                                )}
                                <span className="font-medium text-sm">
                                  {child.title}
                                </span>
                              </Link>
                            )}

                            {child.children && isChildExpanded && (
                              <div className="ml-6 mt-1 space-y-1">
                                {child.children.map(
                                  (
                                    grandchild: MenuItem,
                                    grandchildIndex: number
                                  ) => {
                                    const grandchildFullUrl = `${item.href}${childHref}${grandchild.href}`;
                                    const isGrandchildActive =
                                      pathName === grandchildFullUrl;

                                    return (
                                      <Link
                                        key={grandchildIndex}
                                        href={grandchildFullUrl || ''}
                                        className={`flex items-center gap-3 py-2 px-3 mx-2 rounded-md transition-all duration-200 ${
                                          isGrandchildActive
                                            ? 'bg-blue-100 text-blue-700'
                                            : 'text-gray-600 hover:bg-gray-50'
                                        }`}
                                      >
                                        {grandchild.icon && (
                                          <grandchild.icon
                                            size={14}
                                            className={
                                              isGrandchildActive
                                                ? 'text-blue-600'
                                                : 'text-gray-400'
                                            }
                                          />
                                        )}
                                        <span className="font-medium text-sm">
                                          {grandchild.title}
                                        </span>
                                      </Link>
                                    );
                                  }
                                )}
                              </div>
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Menu;
