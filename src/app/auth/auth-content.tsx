'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import storage from '../../components/utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';
import { useRoleStore } from '@/lib/stores/hr/roles';
import { getSessionToken } from '@/services/api/auth';

export default function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authComplete, setAuthComplete] = useState(false);

  const getJWTProfile = useAuthStore((state) => state.getJwtUserProfile);
  const getFnUserDetails = useAuthStore((state) => state.getFnUserDetails);
  const clearUserData = useAuthStore((state) => state.clearUserData);
  const userProfile = useAuthStore((state) => state.userProfile);
  const userDetails = useAuthStore((state) => state.userDetails);

  const {
    employeeRole,
    getEmployeeRole,
    loading: roleLoading,
  } = useRoleStore();

  useEffect(() => {
    const handleAuth = async () => {
      try {
        const sessionId: string | null = searchParams.get('session');

        if (!sessionId) {
          setError('No session ID provided');
          window.location.href =
            process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
          return;
        }


        // Call getSessionToken API to get the JWT token
        const response = await getSessionToken({
          sessionId: sessionId,
          app: 'HRIS',
        });

        console.log("response", response.data)

        if (!response.data) {
          setError('Failed to get session token');
          setIsLoading(false);
          window.location.href =
            process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
          return;
        }

        // Type-safe destructuring
        const { token, expiresIn } = response.data;

        if (!token) {
          setError('No token received from server');
          setIsLoading(false);
          window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
          return;
        }

        // Store the token
        storage.setItem('sso_token', token);
        storage.setItem('sso_expires_in', expiresIn?.toString() || '3600');
        storage.setItem('loggedIn', '1');

        // Get JWT profile
        getJWTProfile(token);

        setTimeout(async () => {
          const currentUserProfile = useAuthStore.getState().userProfile;

          if (currentUserProfile && currentUserProfile[0]?.username) {
            const usernameLowerCases =
              currentUserProfile[0].username.toLowerCase();
            await getFnUserDetails(usernameLowerCases);

            setIsLoading(false);
            setAuthComplete(true);

            // Fetch role AFTER auth completes with new token
            const userDetailsState = useAuthStore.getState().userDetails;
            if (userDetailsState?.employee_id) {
              await getEmployeeRole(Number(userDetailsState.employee_id));
            }
          } else {
            setError('Unable to extract user information from token');
            setIsLoading(false);
          }

        }, 500);

        //----------------------------------
        
        // storage.removeItem('sso_token');
        // clearUserData();
        // const token: string | null = searchParams.get('token');

        // if (!token) {
        //   window.location.href =
        //     process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
        //   return;
        // }
        // storage.setItem('sso_token', token);
        // storage.setItem('loggedIn', '1');
        // getJWTProfile(token);

        // const currentUserProfile = useAuthStore.getState().userProfile;

        // if (currentUserProfile && currentUserProfile[0]?.username) {
        //   const usernameLowerCases =
        //     currentUserProfile[0].username.toLowerCase();
        //   await getFnUserDetails(usernameLowerCases);

        //   setIsLoading(false);
        //   setAuthComplete(true);

        //   // Fetch role AFTER auth completes with new token
        //   const userDetailsState = useAuthStore.getState().userDetails;
        //   if (userDetailsState?.employee_id) {
        //     await getEmployeeRole(Number(userDetailsState.employee_id));
        //   }
        // } else {
        //   setError('Unable to extract user information from token');
        //   setIsLoading(false);
        // }

      } catch {
        setError('Authentication failed');
        setIsLoading(false);
        window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
      }
    };

    handleAuth();
  }, [
    searchParams,
    getJWTProfile,
    getFnUserDetails,
    clearUserData,
    getEmployeeRole,
  ]);

  useEffect(() => {
    if (authComplete && !roleLoading && employeeRole) {
      if (employeeRole.role_id) {
        router.push('/user');
      } else {
        router.push('/not-found');
      }
    }
  }, [authComplete, roleLoading, employeeRole, router]);

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-4">
        <div className="text-red-500 text-center">
          <p className="text-lg font-semibold">Authentication Error</p>
          <p className="text-sm">{error}</p>
        </div>
        <button
          onClick={() =>
          (window.location.href =
            process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login')
          }
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Return to Login
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-center items-center h-64 gap-4">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      <div>
        {roleLoading
          ? 'Checking user permissions...'
          : userProfile
            ? 'Fetching user details...'
            : 'Authenticating...'}
      </div>
      {userDetails && (
        <div className="text-sm text-gray-600">
          Welcome, {userDetails.first_name + ' ' + userDetails.last_name}
        </div>
      )}
    </div>
  );
}
