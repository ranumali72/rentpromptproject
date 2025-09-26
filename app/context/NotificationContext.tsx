// context/NotificationContext.tsx
"use client";

import { createContext, useContext, ReactNode } from "react";
import { useNotifications } from "../hooks/useNotifications";

const NotificationContext = createContext<ReturnType<typeof useNotifications> | null>(null);

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const notificationHook = useNotifications();
  return (
    <NotificationContext.Provider value={notificationHook}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotificationContext = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotificationContext must be used inside NotificationProvider");
  }
  return context;
};
