
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import NotificationsLink from "@/components/notifications/NotificationsLink";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    const roles: string[] = JSON.parse(
      localStorage.getItem("roles") ?? "[]",
    );

    setTimeout(() => {
      setIsAdmin(roles.includes("admin"));
      setCheckingAuth(false);
    }, 0);
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("roles");
    router.replace("/login");
  }

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-100 text-gray-900">
      <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-6 py-5">
          <h1 className="text-lg font-semibold">Dashboard</h1>
        </div>

        <nav className="flex flex-1 flex-col p-4">
          <div className="space-y-1">
            <Link
              href="/dashboard/posts"
              className="block rounded-lg px-4 py-2.5 text-gray-700 hover:bg-gray-100"
            >
              My Posts
            </Link>

            <NotificationsLink />
          </div>

          {isAdmin && (
            <div className="mt-6">
              <p className="px-4 pb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Administration
              </p>

              <div className="space-y-1">
                <Link
                  href="/dashboard/admin/roles"
                  className="block rounded-lg px-4 py-2.5 text-gray-700 hover:bg-gray-100"
                >
                  Roles & Permissions
                </Link>

                <Link
                  href="/dashboard/admin/users"
                  className="block rounded-lg px-4 py-2.5 text-gray-700 hover:bg-gray-100"
                >
                  User Role Management
                </Link>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="mt-auto w-full rounded-lg px-4 py-2.5 text-left text-gray-700 hover:bg-gray-100"
          >
            Logout
          </button>
        </nav>
      </aside>

      <main className="flex-1 bg-gray-100 p-8">{children}</main>
    </div>
  );
}
