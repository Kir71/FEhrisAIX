'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/lib/stores/ui/sidebar.store';
import useAuthStore from '@/lib/stores/global/user';
import { useEmployeeRole } from '@/hooks/useRole';
import { hasRouteAccess, type RoleCode } from '@/config/route-permissions';
import {
  ChevronDown,
  X,
  LayoutDashboard,
  UserRound,
  FileText,
  Clock,
  CheckSquare,
  Users,
  UserCog2,
  Briefcase,
  BriefcaseBusiness,
  Building2,
  MapPin,
  GitBranch,
  Layers,
  Database,
  Megaphone,
  Upload,
  BarChart3,
  CalendarDays,
  User,
  Laptop,
  Monitor,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';

interface MenuItem {
  title: string;
  href?: string;
  icon?: any;
  absolutePath?: boolean;
  defaultOpen?: boolean;
  children?: MenuItem[];
}

// Menu items from your existing structure
const menuItems: MenuItem[] = [
  {
    title: 'Home',
    href: '/user',
    icon: LayoutDashboard,
    absolutePath: true,
  },
  {
    title: 'Memo',
    href: '/user/memo',
    icon: FileText,
  },
  {
    title: 'Profile',
    href: '/user/profile',
    icon: User,
  },
  {
    title: 'Leave',
    icon: FileText,
    children: [
      {
        title: 'Leave Status',
        href: '/user/leave-status',
        icon: Clock,
      },
      {
        title: 'Request Leave',
        href: '/user/request-leave',
        icon: FileText,
      },
      {
        title: 'Leave Approval',
        href: '/user/leave-approval',
        icon: CheckSquare,
      },
    ],
  },
  {
    title: 'Directory',
    href: '/user/directory',
    icon: Users,
  },
  {
    title: 'Staff Status',
    href: '/user/staff-status',
    icon: MapPin,
  },
  {
    title: 'Calendar',
    href: '/user/calendar',
    icon: CalendarDays,
  },
  {
    title: 'Applications',
    href: '/user/applications',
    icon: Laptop,
    children: [
      {
        title: 'SSO',
        href: '/sso',
        icon: Monitor,
      },
      {
        title: 'TRAX',
        href: '/trax',
        icon: Monitor,
      },
      {
        title: 'VINEX',
        href: '/vinex',
        icon: Monitor,
      },
    ],
  },
  {
    title: 'Admin',
    href: '/admin',
    icon: Briefcase,
    defaultOpen: false,
    children: [
      {
        title: 'Add Employee',
        href: '/add-employee',
        icon: UserRound,
      },
      {
        title: 'Employees',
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
            title: 'Organization',
            href: '/organization',
            icon: BriefcaseBusiness,
          },
          {
            title: 'Leave',
            href: '/leave',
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
            icon: Clock,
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
      {
        title: 'Reports and Analytics',
        href: '/reports-analytics',
        icon: BarChart3,
        children: [
          {
            title: 'Employee Management',
            href: '/employee-management',
            icon: Users,
          },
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
        ],
      },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { isCollapsed, isMobileOpen, closeMobile } = useSidebarStore();
  const { employeeRole, isLoading: roleLoading } = useEmployeeRole();
  const userRoleCode = employeeRole?.role_code as RoleCode | undefined;

  // Filter menu items by role
  const filterMenuByRole = (items: MenuItem[], parentPath = ''): MenuItem[] => {
    return items
      .map((item) => {
        const fullUrl = item.absolutePath
          ? item.href
          : `${parentPath}${item.href || ''}`;

        if (!item.href) {
          if (item.children) {
            const filteredChildren = filterMenuByRole(item.children, parentPath);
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
          const filteredChildren = filterMenuByRole(item.children, childParentPath);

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

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={closeMobile} />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex flex-col bg-[var(--color-sidebar-bg)] sidebar-transition',
          isCollapsed ? 'w-16' : 'w-[220px]',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo/Brand area */}
        <div className="flex items-center justify-between px-3 py-4 border-b border-[var(--color-sidebar-border)]">
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              {/* <Image src="/logo_jurunilai.png" alt="logo" width={60} height={60} /> */}
              <span className="text-sm font-bold text-white truncate">HRIS</span>
            </div>
          )}
          <button
            onClick={closeMobile}
            className="lg:hidden p-1 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
          {allowedMenuItems.map((item) => (
            <NavItem
              key={item.title}
              item={item}
              collapsed={isCollapsed}
              pathname={pathname}
              parentPath=""
            />
          ))}
        </nav>
      </aside>
    </>
  );
}

function NavItem({
  item,
  collapsed,
  pathname,
  parentPath = '',
}: {
  item: MenuItem;
  collapsed: boolean;
  pathname: string;
  parentPath?: string;
}) {
  const [open, setOpen] = useState(() => {
    if (!item.children) return false;

    // Use defaultOpen if specified
    if (item.defaultOpen) return true;

    const fullPath = item.absolutePath ? item.href : `${parentPath}${item.href || ''}`;
    return item.children.some((c) => {
      const childPath = `${fullPath}${c.href || ''}`;
      return pathname.startsWith(childPath);
    });
  });

  const fullPath = item.absolutePath ? item.href : `${parentPath}${item.href || ''}`;
  const isActive = item.href ? pathname === fullPath : false;

  if (item.children) {
    return (
      <div>
        <button
          onClick={() => setOpen((o) => !o)}
          className={cn(
            'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
            isActive
              ? 'bg-[var(--color-sidebar-active)] text-white'
              : 'text-[var(--color-sidebar-text)] hover:bg-[var(--color-sidebar-hover)] hover:text-white'
          )}
        >
          {item.icon && <item.icon className="h-4 w-4 shrink-0" />}
          {!collapsed && (
            <>
              <span className="flex-1 text-left font-medium">{item.title}</span>
              <ChevronDown
                className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')}
              />
            </>
          )}
        </button>

        {!collapsed && open && (
          <div className="mt-0.5 ml-3 border-l border-[var(--color-sidebar-border)] pl-3 space-y-0.5">
            {item.children.map((child) => (
              <NavItem
                key={child.title}
                item={child}
                collapsed={false}
                pathname={pathname}
                parentPath={fullPath}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (!item.href) return null;

  return (
    <Link
      href={fullPath!}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
        isActive
          ? 'bg-[var(--color-sidebar-active)] text-white'
          : 'text-[var(--color-sidebar-text)] hover:bg-[var(--color-sidebar-hover)] hover:text-white'
      )}
    >
      {item.icon && <item.icon className="h-4 w-4 shrink-0" />}
      {!collapsed && <span className="font-medium">{item.title}</span>}
    </Link>
  );
}
