'use client';

import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useSidebarStore } from '@/lib/stores/ui/sidebar.store';
import { useLayoutStore } from '@/lib/stores/ui/layout.store';
import { cn } from '@/lib/utils';

interface ShellProps {
  children: React.ReactNode;
  title?: string;
}

export function Shell({ children, title }: ShellProps) {
  const { isCollapsed } = useSidebarStore();
  const { isFullWidth } = useLayoutStore();

  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)]">
      <Sidebar />
      <Header title={title} />

      <main
        className={cn(
          'pt-[56px] transition-all duration-200',
          isCollapsed ? 'lg:pl-16' : 'lg:pl-[220px]'
        )}
      >
        <div
          className={cn(
            'animate-page p-6 transition-all duration-200',
            !isFullWidth && 'mx-auto max-w-7xl'
          )}
        >
          {children}
        </div>
      </main>
    </div>
  );
}
