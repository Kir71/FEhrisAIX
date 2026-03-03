export type RoleCode = 'ADMIN' | 'MGR' | 'EMP' | 'HR' | 'SUP' | 'FIN' | 'IT';

export interface RoutePermission {
  path: string;
  allowedRoles: RoleCode[];
  description?: string;
}

export const routePermissions: RoutePermission[] = [
  // User routes
  {
    path: '/user/profile',
    allowedRoles: ['ADMIN', 'MGR', 'EMP', 'HR', 'SUP', 'FIN', 'IT'],
    description: 'User profile - All roles',
  },
  {
    path: '/user/leave-status',
    allowedRoles: ['ADMIN', 'MGR', 'EMP', 'HR', 'SUP', 'FIN', 'IT'],
    description: 'Leave status - All roles',
  },
  {
    path: '/user/request-leave',
    allowedRoles: ['ADMIN', 'MGR', 'EMP', 'HR', 'SUP', 'FIN', 'IT'],
    description: 'Request leave - All roles',
  },
  {
    path: '/user/leave-approval',
    allowedRoles: ['ADMIN', 'MGR', 'HR', 'SUP', 'IT'],
    description: 'Leave approval - Managers, supervisors, HR, IT, and admins',
  },
  {
    path: '/user/directory',
    allowedRoles: ['ADMIN', 'MGR', 'EMP', 'HR', 'SUP', 'FIN', 'IT'],
    description: 'Employee directory - All roles',
  },
  {
    path: '/user/staff-status',
    allowedRoles: ['ADMIN', 'MGR', 'EMP', 'HR', 'SUP', 'FIN', 'IT'],
    description: 'Staff status - All roles',
  },
  {
    path: '/user/calendar',
    allowedRoles: ['ADMIN', 'MGR', 'EMP', 'HR', 'SUP', 'FIN', 'IT'],
    description: 'Calendar - All roles',
  },

  {
    path: '/admin/hr-configuration/company',
    allowedRoles: ['ADMIN', 'HR', 'IT'],
    description: 'Company configuration',
  },
  {
    path: '/admin/hr-configuration/region',
    allowedRoles: ['ADMIN', 'HR', 'IT'],
    description: 'Region configuration',
  },
  {
    path: '/admin/hr-configuration/branch',
    allowedRoles: ['ADMIN', 'HR', 'IT'],
    description: 'Branch configuration',
  },
  {
    path: '/admin/hr-configuration/department',
    allowedRoles: ['ADMIN', 'HR', 'IT'],
    description: 'Department configuration',
  },
  {
    path: '/admin/hr-configuration/division',
    allowedRoles: ['ADMIN', 'HR', 'IT'],
    description: 'Division configuration',
  },
  {
    path: '/admin/hr-configuration/leave-status',
    allowedRoles: ['ADMIN', 'HR', 'IT'],
    description: 'Leave status configuration',
  },
  {
    path: '/admin/hr-configuration/leave-types',
    allowedRoles: ['ADMIN', 'HR', 'IT'],
    description: 'Leave types configuration',
  },
  {
    path: '/admin/hr-configuration/work-model',
    allowedRoles: ['ADMIN', 'HR', 'IT'],
    description: 'Work model configuration',
  },
  {
    path: '/admin/hr-configuration/policies',
    allowedRoles: ['ADMIN', 'HR', 'IT'],
    description: 'Policies configuration',
  },
  {
    path: '/admin/hr-configuration/calendar-maintenance',
    allowedRoles: ['ADMIN', 'HR', 'IT'],
    description: 'Calendar maintenance',
  },
  {
    path: '/admin/hr-configuration/announcement',
    allowedRoles: ['ADMIN', 'HR', 'IT'],
    description: 'Announcement management',
  },

    {
    path: '/admin/hr-configuration/document-types',
    allowedRoles: ['ADMIN', 'HR', 'IT'],
    description: 'Document Types management',
  },

  {
    path: '/admin/employee/',
    allowedRoles: ['ADMIN', 'HR'],
    description: 'Employee management - All employee routes',
  },
  {
    path: '/admin/add-employee',
    allowedRoles: ['ADMIN', 'HR'],
    description: 'Add new employee',
  },

  {
    path: '/admin',
    allowedRoles: ['ADMIN', 'HR'],
    description: 'Admin dashboard',
  },
];

export function hasRouteAccess(
  roleCode: RoleCode | null | undefined,
  pathname: string
): boolean {
  if (!roleCode) return false;

  const matchingPermissions = routePermissions
    .filter((permission) => pathname.startsWith(permission.path))
    .sort((a, b) => b.path.length - a.path.length);

  const permission = matchingPermissions[0];

  if (!permission) {
    return true;
  }

  return permission.allowedRoles.includes(roleCode);
}

export function getAllowedRoutes(
  roleCode: RoleCode | null | undefined
): string[] {
  if (!roleCode) return [];

  return routePermissions
    .filter((permission) => permission.allowedRoles.includes(roleCode))
    .map((permission) => permission.path);
}
