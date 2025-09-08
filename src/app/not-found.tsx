'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Home } from 'lucide-react';

import { Button } from '@/components/ui/button';

export default function NotFound() {
  const [mounted, setMounted] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);

    // Check if we can go back in history
    if (typeof window !== 'undefined') {
      setCanGoBack(window.history.length > 1);
    }
  }, []);

  const handleGoBack = () => {
    if (canGoBack) {
      router.back();
    } else {
      router.push('/');
    }
  };

  if (!mounted) return null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 dark:bg-zinc-950">
      <div className="mx-auto max-w-md text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <div className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-zinc-300 to-zinc-400 opacity-75 blur dark:from-zinc-700 dark:to-zinc-800" />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-white text-4xl font-bold text-zinc-900 dark:bg-zinc-900 dark:text-zinc-200">
                404
              </div>
            </div>
          </div>

          <h1 className="mb-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Page not found
          </h1>

          <p className="mb-8 text-zinc-600 dark:text-zinc-400">
            Sorry, we couldn't find the page you're looking for. It might have
            been moved or doesn't exist.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              onClick={handleGoBack}
              variant="outline"
              size="lg"
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              {canGoBack ? 'Go back' : 'Go home'}
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
