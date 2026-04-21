'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
//
export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  useEffect(() => {
    if (token === null) {
      window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
    } else if (token) {
      router.push('/sso?token=' + token);
    }
  }, [router, token]); // Dependencies are correct

  // Show a loading state while redirecting
  return (
    <div className="flex flex-col justify-center items-center h-64 gap-4">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      <div>Redirecting to authentication...</div>
    </div>
  );
}
