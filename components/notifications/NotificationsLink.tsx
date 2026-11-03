"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { getNotifications } from "@/lib/api";
import { NOTIFICATIONS_CHANGED_EVENT } from "@/lib/notifications";

export default function NotificationsLink() {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    async function loadUnreadCount() {
      try {
        const notifications = await getNotifications();

        setUnreadCount(
          notifications.filter((notification) => !notification.is_read)
            .length,
        );
      } catch {
        setUnreadCount(0);
      }
    }

    void loadUnreadCount();

    window.addEventListener(
      NOTIFICATIONS_CHANGED_EVENT,
      loadUnreadCount,
    );

    return () => {
      window.removeEventListener(
        NOTIFICATIONS_CHANGED_EVENT,
        loadUnreadCount,
      );
    };
  }, []);

  return (
    <Link
      href="/dashboard/notifications"
      className="flex items-center justify-between rounded-lg px-4 py-2.5 text-gray-700 hover:bg-gray-100"
    >
      <span>Notifications</span>

      {unreadCount > 0 && (
        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
          {unreadCount}
        </span>
      )}
    </Link>
  );
}
