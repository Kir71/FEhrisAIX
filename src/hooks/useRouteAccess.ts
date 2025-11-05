'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useRoleCheck } from './useRole';
import { hasRouteAccess, type RoleCode } from '@/config/route-permissions';

export function useRouteAccess() {
  const pathname = usePathname();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  // Get all possible roles to check if user has any role
  const { roleCode, isLoading } = useRoleCheck([
    'ADMIN',
    'MGR',
    'EMP',
    'HR',
    'SUP',
    'FIN',
    'IT',
  ]);

  useEffect(() => {
    if (isLoading) {
      setIsChecking(true);
      return;
    }

    const hasAccess = hasRouteAccess(roleCode as RoleCode, pathname);

    if (!hasAccess) {
      router.replace('/not-found');
    } else {
      setIsChecking(false);
    }
  }, [pathname, roleCode, isLoading, router]);

  return {
    hasAccess: hasRouteAccess(roleCode as RoleCode, pathname),
    isChecking: isChecking || isLoading,
    roleCode,
  };
}

export function useCanAccessRoute(routePath: string) {
  const { roleCode, isLoading } = useRoleCheck([
    'ADMIN',
    'MGR',
    'EMP',
    'HR',
    'SUP',
    'FIN',
    'IT',
  ]);

  return {
    canAccess: hasRouteAccess(roleCode as RoleCode, routePath),
    isLoading,
    roleCode,
  };
}
