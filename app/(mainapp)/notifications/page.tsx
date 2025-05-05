"use client"
import { useNotifications } from "@/app/hooks/useNotifications";
import NotificationList from "@/components/notification/notificationList";
import Container from "@/components/ui/container";
import React from "react";

export default function Notification() {
  const { notifications, markAsRead } = useNotifications();
  return (
    <div>
      <Container>
        {/* <NotificationList />
         */}
        <div className="max-w-3xl mx-auto pt-28 px-4">
          <h1 className="text-2xl font-bold mb-6 text-[#572af8]">
            Notifications
          </h1>
          <div className="bg-white rounded-lg shadow-md divide-y">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No notifications found.
              </div>
            ) : (
              notifications.map((notif) => (
                <NotificationList
                  key={notif.id}
                  notif={notif}
                  onClick={() => markAsRead(notif.id)}
                />
              ))
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
