'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import storage from '../../components/utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';
import { useRoleStore } from '@/lib/stores/hr/roles';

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
        console.log('STEP 1: Starting authentication flow');

        console.log('STEP 2: Removing old token from storage');
        storage.removeItem('sso_token');

        console.log('STEP 3: Clearing user data');
        clearUserData();

        console.log('STEP 4: Getting token from URL');
        const token: string | null = searchParams.get('token');

        if (!token) {
          console.log('ERROR: No token found in URL');
          window.location.href =
            process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
          return;
        }

        console.log(
          'STEP 5: Storing new token in storage',
          token.substring(0, 20) + '...'
        );
        storage.setItem('sso_token', token);
        storage.setItem('loggedIn', '1');

        console.log('STEP 6: Getting JWT profile from token');
        getJWTProfile(token);

        const currentUserProfile = useAuthStore.getState().userProfile;
        console.log('STEP 7: User profile retrieved:', currentUserProfile);

        if (currentUserProfile && currentUserProfile[0]?.username) {
          const usernameLowerCases =
            currentUserProfile[0].username.toLowerCase();

          console.log('STEP 8: Fetching user details for:', usernameLowerCases);
          await getFnUserDetails(usernameLowerCases);
          console.log('STEP 9: User details fetched successfully');

          setIsLoading(false);
          setAuthComplete(true);
          console.log('STEP 10: Auth complete, now fetching role');

          // Fetch role AFTER auth completes with new token
          const userDetailsState = useAuthStore.getState().userDetails;
          if (userDetailsState?.employee_id) {
            await getEmployeeRole(Number(userDetailsState.employee_id));
            console.log('STEP 11: Role fetched successfully');
          }
        } else {
          console.log('ERROR: Unable to extract user information from token');
          setError('Unable to extract user information from token');
          setIsLoading(false);
        }
      } catch (err) {
        console.error('Authentication error:', err);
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
    console.log('ROUTING CHECK:', {
      authComplete,
      roleLoading,
      employeeRole,
      hasRoleId: employeeRole?.role_id,
    });

    if (authComplete && !roleLoading && employeeRole) {
      if (employeeRole.role_id) {
        console.log(
          'STEP 12: Routing to /user with role_id:',
          employeeRole.role_id
        );
        router.push('/user');
      } else {
        console.log('STEP 12: No role_id found, routing to /not-found');
        router.push('/not-found');
      }
    } else {
      console.log('Waiting for conditions:', {
        waitingForAuth: !authComplete,
        waitingForRole: roleLoading,
        waitingForEmployeeRole: !employeeRole,
      });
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
