'use client';

import { useEffect, useState } from 'react';
import useAuthStore from '@/lib/stores/global/user';
import { useRoleStore } from '@/lib/stores/hr/roles';

export function useEmployeeRole() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userDetails = useAuthStore((state) => state.userDetails);
  const { employeeRole, getEmployeeRole, loading } = useRoleStore();

  useEffect(() => {
    const fetchRole = async () => {
      if (userDetails?.employee_id) {
        setIsLoading(true);
        setError(null);
        try {
          const response = await getEmployeeRole(
            Number(userDetails.employee_id)
          );
          if (!response.ok) {
            setError('Failed to fetch employee role');
          }
        } catch (err) {
          setError(
            err instanceof Error ? err.message : 'Unknown error occurred'
          );
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    fetchRole();
  }, [userDetails?.employee_id, getEmployeeRole]);

  return {
    employeeRole,
    isLoading: isLoading || loading,
    error,
  };
}

export function useEmployeesByRole(roleCode: string) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { employeesByRole, getEmployeesByRole, loading } = useRoleStore();

  useEffect(() => {
    const fetchEmployees = async () => {
      if (roleCode) {
        setIsLoading(true);
        setError(null);
        try {
          const response = await getEmployeesByRole(Number(roleCode));
          if (!response.ok) {
            setError('Failed to fetch employees by role');
          }
        } catch (err) {
          setError(
            err instanceof Error ? err.message : 'Unknown error occurred'
          );
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    fetchEmployees();
  }, [roleCode, getEmployeesByRole]);

  return {
    employees: employeesByRole,
    isLoading: isLoading || loading,
    error,
  };
}

export function useRoleCheck(allowedRoles: string[]) {
  const { employeeRole, isLoading } = useEmployeeRole();

  const hasRole = employeeRole
    ? allowedRoles.includes(employeeRole.role_code)
    : false;

  return {
    hasRole,
    roleCode: employeeRole?.role_code,
    roleName: employeeRole?.role_name,
    isLoading,
  };
}
