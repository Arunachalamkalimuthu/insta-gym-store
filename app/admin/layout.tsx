"use client";

import { useCallback, useState } from "react";
import { Sidebar } from "@/components/admin/sidebar";
import { Topbar } from "@/components/admin/topbar";
import { Login } from "@/components/admin/login";
import { Toaster } from "@/components/admin/toast";
import { useAdminSession } from "@/components/admin/auth";
import { useHydrated } from "@/lib/store";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const authed = useAdminSession();
  const [menu, setMenu] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);

  return (
    <div dir="ltr" lang="en" className="min-h-screen bg-[#f6f7f9] text-iron">
      {!hydrated ? null : !authed ? (
        <Login />
      ) : (
        <>
          <Sidebar open={menu} onClose={closeMenu} />
          <div className="lg:pl-60 print:!pl-0">
            <Topbar onMenu={() => setMenu(true)} />
            <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8 print:max-w-none print:p-0">{children}</main>
          </div>
          <Toaster />
        </>
      )}
    </div>
  );
}
