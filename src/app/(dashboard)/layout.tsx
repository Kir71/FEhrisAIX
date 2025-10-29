'use client';
import Menu from '@/components/Sidebar/Menu';
import type React from 'react';

import Navbar from '@/components/Header/Navbar';
import Image from 'next/image';
import Link from 'next/link';
import { useMenuStore } from '@/lib/stores/menu';

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const menuSidebarActive = useMenuStore((state) => state.menuSidebarActive);
  return (
    <div className="flex bg-[#F1F1F5]">
      {/*LEFT SIDEBAR*/}
      <div
        className={`transition-all duration-300 ease-in-out ${
          menuSidebarActive ? '!w-[0%]' : 'w-[14%]'
        }`}
      >
        <div className="w-[14%] fixed z-0 h-screen overflow-y-auto">
          <div className="pb-0 py-9 px-5">
            <div className="flex justify-between relative">
              <Link
                href="/"
                className="flex items-center justify-center lg:justify-start gap-2"
              >
                <Image src="/logo.png" alt="logo" width={32} height={32} />
              </Link>
            </div>
          </div>
          <Menu />
        </div>
      </div>
      {/*RIGHT CONTAINER*/}
      <div
        className={`w-[86%] z-1 overflow-auto transition-all duration-300 ease-in-out ${
          menuSidebarActive ? '!w-[100%]' : 'w-[86%]'
        }`}
      >
        <div className="bg-white rounded-md m-4">
          <Navbar />
          {children}
        </div>
      </div>
    </div>
  );
}
