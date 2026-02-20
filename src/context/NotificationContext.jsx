// src/context/NotificationContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import services from "../services";
import { getLocalStorageItem } from "../utils/LocalStorageUtils";

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [unreadCount, setUnreadCount] = useState(0);
  const userData = getLocalStorageItem("userData");
  const parsedUser = typeof userData === "string" ? JSON.parse(userData) : userData;

  const refreshUnreadCount = useCallback(async () => {
    try {
      const res = await services.notification.GETALLNOTIFICATION(parsedUser?.id, 1);
      setUnreadCount(res?.data?.data?.unread || 0);
    } catch (e) {
      console.error(e);
    }
  }, [parsedUser?.id]);
  const decrementUnreadCount = () => {
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  return (
    <NotificationContext.Provider
      value={{ unreadCount, setUnreadCount, refreshUnreadCount, decrementUnreadCount }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
