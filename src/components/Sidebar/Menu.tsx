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
  Settings,
  BarChart3,
  Shield,
  Bell,
  Plug,
  TrendingUp,
  Monitor,
  CalendarDays,
  Upload,
  UploadIcon
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useEmployeeRole } from '@/hooks/useRole';
import { hasRouteAccess, type RoleCode } from '@/config/route-permissions';

interface MenuItem {
  title: string;
  href?: string;
  icon?: any;
  absolutePath?: boolean;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    title: 'Home',
    href: '/user',
    icon: LayoutDashboard,
    absolutePath: true,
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
        absolutePath: true,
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
            title: 'Leave Entitlement',
            href: '/leave-entitlement',
            icon: CheckSquare,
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
          {
            title: 'Document Types',
            href: '/document-types',
            icon: Upload,
          },
        ],
      },
      // {
      //   title: 'Settings',
      //   href: '/settings',
      //   icon: Settings,
      //   children: [
      //     {
      //       title: 'Application',
      //       href: '/application',
      //       icon: LayoutDashboard,
      //     },
      //     {
      //       title: 'Security & Access Control',
      //       href: '/security-access-control',
      //       icon: Shield,
      //     },
      //     {
      //       title: 'Notifications & Communications',
      //       href: '/notifications-communications',
      //       icon: Bell,
      //     },
      //     {
      //       title: 'Company Configuration',
      //       href: '/company-configuration',
      //       icon: Building2,
      //     },
      //     {
      //       title: 'Data Management',
      //       href: '/data-management',
      //       icon: Database,
      //     },
      //     {
      //       title: 'Integration Settings',
      //       href: '/integration-settings',
      //       icon: Plug,
      //     },
      //   ],
      // },
      {
        title: 'Reports and Analytics',
        href: '/reports-analytics',
        icon: BarChart3,
        children: [
          // {
          //   title: 'Dashboard (Quick Stats)',
          //   href: '/dashboard',
          //   icon: LayoutDashboard,
          // },
          {
            title: 'Employee Management',
            href: '/employee-management',
            icon: Users,
          },
          // {
          //   title: 'Workforce Analytics',
          //   href: '/workforce-analytics',
          //   icon: TrendingUp,
          // },
          // {
          //   title: 'Time & Attendance',
          //   href: '/time-attendance',
          //   icon: Clock,
          // },

          {
            title: 'Leave Management',
            href: '/leave-management',
            icon: CalendarDays,
          },
                    {
            title: 'Attendance Management',
            href: '/attendance-management',
            icon: Clock,
          },
          // {
          //   title: 'System Performance',
          //   href: '/system-performance',
          //   icon: Monitor,
          // },
        ],
      },
      // {
      //   title: 'Bulk Employee Upload',
      //   href: '/bulk-employee-upload',
      //   icon: UploadIcon,
      //   // children: [
      //   //   // {
      //   //   //   title: 'Dashboard (Quick Stats)',
      //   //   //   href: '/dashboard',
      //   //   //   icon: LayoutDashboard,
      //   //   // },
          

          
      //   // ],
      // },
    ],
  },
];

const Menu = () => {
  const pathName = usePathname();
  const [mounted, setMounted] = useState(false);
  const [activeMenu, setActiveMenu] = useState('');
  const [urlPrefix, setUrlPrefix] = useState('');
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);
  const [collapsedChildren, setCollapsedChildren] = useState<string[]>([]);
  const [lastClickTime, setLastClickTime] = useState<{ [key: string]: number }>(
    {}
  );

  const { employeeRole, isLoading: roleLoading } = useEmployeeRole();
  const userRoleCode = employeeRole?.role_code as RoleCode | undefined;

  const filterMenuByRole = (items: MenuItem[], parentPath = ''): MenuItem[] => {
    return items
      .map((item) => {
        const fullUrl = item.absolutePath
          ? item.href
          : `${parentPath}${item.href || ''}`;

        if (!item.href) {
          if (item.children) {
            const filteredChildren = filterMenuByRole(
              item.children,
              parentPath
            );
            if (filteredChildren.length === 0) {
              return null;
            }
            return {
              ...item,
              children: filteredChildren,
            };
          }
          return item;
        }

        const hasAccess = hasRouteAccess(userRoleCode, fullUrl as string);

        if (item.children) {
          const childParentPath = item.absolutePath ? '' : fullUrl;
          const filteredChildren = filterMenuByRole(
            item.children,
            childParentPath
          );

          if (filteredChildren.length === 0) {
            return null;
          }

          return {
            ...item,
            children: filteredChildren,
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

    setExpandedMenus((prev) => {
      const menusToOpen: string[] = [...prev];

      menuItems.forEach((item) => {
        if (item.children) {
          const hasActiveChild = item.children.some((child) => {
            if (child.children) {
              return child.children.some((grandchild) => {
                const grandchildFullUrl = `${item.href}${child.href || ''}${grandchild.href
                  }`;
                return pathName === grandchildFullUrl;
              });
            }
            if (!child.href) return false;
            const childFullUrl = `${item.href}${child.href || ''}`;
            return pathName === childFullUrl;
          });

          if (hasActiveChild && item.href && !menusToOpen.includes(item.href)) {
            menusToOpen.push(item.href);
          }

          item.children.forEach((child) => {
            if (child.children) {
              const hasActiveGrandchild = child.children.some((grandchild) => {
                const grandchildFullUrl = `${item.href}${child.href || ''}${grandchild.href
                  }`;
                return pathName === grandchildFullUrl;
              });

              if (
                hasActiveGrandchild &&
                child.href &&
                !menusToOpen.includes(child.href)
              ) {
                menusToOpen.push(child.href);
              }
            }
          });
        }
      });

      return menusToOpen;
    });
  }, [pathName]);

  const toggleMenu = (href: string, parentHref?: string) => {
    const now = Date.now();
    const lastClick = lastClickTime[href] || 0;
    const isDoubleClick = now - lastClick < 300;

    setLastClickTime((prev) => ({ ...prev, [href]: now }));

    if (isDoubleClick) {
      setCollapsedChildren((prev) => {
        if (prev.includes(href)) {
          return prev.filter((item) => item !== href);
        } else {
          return [...prev, href];
        }
      });
      return;
    }

    setExpandedMenus((prev) => {
      const isCurrentlyExpanded = prev.includes(href);

      if (isCurrentlyExpanded && parentHref) {
        let newExpanded = [...prev];

        if (!newExpanded.includes(parentHref)) {
          newExpanded.push(parentHref);
        }

        const parentItem = menuItems.find((item) => item.href === parentHref);
        if (parentItem?.children) {
          parentItem.children.forEach((child) => {
            if (
              child.href &&
              child.href !== href &&
              child.href !== parentHref
            ) {
              newExpanded = newExpanded.filter((item) => item !== child.href);
              if (child.children) {
                child.children.forEach((grandchild) => {
                  if (grandchild.href) {
                    newExpanded = newExpanded.filter(
                      (item) => item !== grandchild.href
                    );
                  }
                });
              }
            }
          });
        }

        if (!newExpanded.includes(href)) {
          newExpanded.push(href);
        }

        return newExpanded;
      }

      if (isCurrentlyExpanded && !parentHref) {
        return prev.filter((item) => item !== href);
      }

      let newExpanded = [...prev];

      if (!parentHref) {
        const level1Menus = menuItems
          .filter((item) => item.href && item.children)
          .map((item) => item.href)
          .filter((h): h is string => h !== undefined);

        level1Menus.forEach((level1Href) => {
          if (level1Href !== href) {
            newExpanded = newExpanded.filter((item) => item !== level1Href);

            const level1Item = menuItems.find(
              (item) => item.href === level1Href
            );
            if (level1Item?.children) {
              level1Item.children.forEach((child) => {
                if (child.href) {
                  newExpanded = newExpanded.filter(
                    (item) => item !== child.href
                  );
                  if (child.children) {
                    child.children.forEach((grandchild) => {
                      if (grandchild.href) {
                        newExpanded = newExpanded.filter(
                          (item) => item !== grandchild.href
                        );
                      }
                    });
                  }
                }
              });
            }
          }
        });
      }

      if (parentHref && !newExpanded.includes(parentHref)) {
        newExpanded.push(parentHref);
      }

      if (parentHref) {
        const parentItem = menuItems.find((item) => item.href === parentHref);
        if (parentItem?.children) {
          parentItem.children.forEach((child) => {
            if (
              child.href &&
              child.href !== href &&
              child.href !== parentHref
            ) {
              newExpanded = newExpanded.filter((item) => item !== child.href);
              if (child.children) {
                child.children.forEach((grandchild) => {
                  if (grandchild.href) {
                    newExpanded = newExpanded.filter(
                      (item) => item !== grandchild.href
                    );
                  }
                });
              }
            }
          });
        }
      }

      if (!newExpanded.includes(href)) {
        newExpanded.push(href);
      }

      return newExpanded;
    });
  };

  const isParentActive = (item: MenuItem) => {
    if (item.children) {
      return item.children.some((child) => {
        if (child.children) {
          return child.children.some((grandchild) => {
            const grandchildFullUrl = `${item.href}${child.href || ''}${grandchild.href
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
    <div className="mt-4 text-sm pb-12">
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
                    className={`flex items-center justify-between py-2.5 px-4 mx-2 cursor-pointer rounded-lg transition-all duration-200 ${isActive || hasActiveChild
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
                    className={`flex items-center gap-3 py-2.5 px-4 mx-2 rounded-lg transition-all duration-200 ${isActive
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

                {item.children &&
                  isExpanded &&
                  !collapsedChildren.includes(item.href || '') && (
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
                                  onClick={() =>
                                    toggleMenu(childHref, item.href)
                                  }
                                  className={`flex items-center justify-between py-2 px-3 mx-2 cursor-pointer rounded-md transition-all duration-200 ${isChildActive || hasActiveGrandchild
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-gray-600 hover:bg-gray-50'
                                    }`}
                                >
                                  <div className="flex items-center gap-2.5">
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
                                    <span className="font-medium text-sm leading-tight">
                                      {child.title}
                                    </span>
                                  </div>
                                  {isChildExpanded ? (
                                    <ChevronDown
                                      size={14}
                                      className="text-gray-400 flex-shrink-0"
                                    />
                                  ) : (
                                    <ChevronRight
                                      size={14}
                                      className="text-gray-400 flex-shrink-0"
                                    />
                                  )}
                                </div>
                              ) : (
                                <Link
                                  href={childFullUrl || ''}
                                  className={`flex items-center gap-2.5 py-2 px-3 mx-2 rounded-md transition-all duration-200 ${isChildActive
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
                                  <span className="font-medium text-sm leading-tight">
                                    {child.title}
                                  </span>
                                </Link>
                              )}

                              {child.children &&
                                isChildExpanded &&
                                !collapsedChildren.includes(childHref) && (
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
                                            className={`flex items-center gap-2.5 py-1.5 px-3 mx-2 rounded-md transition-all duration-200 ${isGrandchildActive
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
                                            <span className="font-medium text-sm leading-tight">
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
