"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import Loading from "@/components/ui/Loading";
import {
  ApiError,
  getNotifications,
  markNotificationAsRead,
} from "@/lib/api";
import { dispatchNotificationsChanged } from "@/lib/notifications";
import type { Notification } from "@/lib/types";

function formatDate(value: string | null) {
  if (!value) {
    return "";
  }

  return new Date(value).toLocaleString();
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState<number | null>(null);

  useEffect(() => {
    async function loadNotifications() {
      setLoading(true);

      try {
        const data = await getNotifications();
        setNotifications(data);
      } catch (error) {
        if (error instanceof ApiError) {
          toast.error(error.message);
        } else {
          toast.error("Something went wrong.");
        }
      } finally {
        setLoading(false);
      }
    }

    void loadNotifications();
  }, []);

  async function handleMarkAsRead(notificationId: number) {
    try {
      setMarkingId(notificationId);

      await markNotificationAsRead(notificationId);

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId
            ? { ...notification, is_read: true }
            : notification,
        ),
      );

      dispatchNotificationsChanged();
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error("Something went wrong.");
      }
    } finally {
      setMarkingId(null);
    }
  }

  if (loading) {
    return <Loading />;
  }

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read,
  ).length;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>

      <p className="mt-2 mb-3 text-gray-600">
        {unreadCount > 0
          ? `You have ${unreadCount} unread notification${
              unreadCount === 1 ? "" : "s"
            }.`
          : "You're all caught up."}
      </p>

      {notifications.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            No notifications
          </h2>

          <p className="mt-2 text-gray-600">
            New notifications will appear here.
          </p>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {notifications.map((notification) => (
            <li
              key={notification.id}
              className={`rounded-lg border bg-white p-6 shadow-sm ${
                notification.is_read
                  ? "border-gray-200"
                  : "border-blue-300"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    {!notification.is_read && (
                      <span
                        className="h-2 w-2 rounded-full bg-blue-600"
                        aria-label="Unread"
                      />
                    )}

                    <h2 className="text-lg font-semibold text-gray-900">
                      {notification.title}
                    </h2>
                  </div>

                  <p className="mt-2 text-gray-600">
                    {notification.message}
                  </p>

                  <p className="mt-2 text-sm text-gray-400">
                    {formatDate(notification.created_at)}
                  </p>
                </div>

                {!notification.is_read && (
                  <button
                    type="button"
                    onClick={() => handleMarkAsRead(notification.id)}
                    disabled={markingId === notification.id}
                    className="shrink-0 text-sm font-medium text-blue-600 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {markingId === notification.id
                      ? "Marking..."
                      : "Mark as read"}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
