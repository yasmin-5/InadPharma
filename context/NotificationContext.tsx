import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';
import { Icon } from '../components/common/Icon';

interface Notification {
  id: number;
  message: string;
}

interface NotificationContextType {
  addNotification: (message: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// FIX: Changed component props to use React.PropsWithChildren to resolve type error in App.tsx.
export const NotificationProvider = ({ children }: React.PropsWithChildren) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = useCallback((message: string) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000); // Notification disappears after 5 seconds
  }, []);

  return (
    <NotificationContext.Provider value={{ addNotification }}>
      {children}
      <NotificationContainer notifications={notifications} />
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

interface NotificationContainerProps {
    notifications: Notification[];
}

export const NotificationContainer: React.FC<NotificationContainerProps> = ({ notifications }) => {
    return (
        <div className="fixed bottom-5 end-5 z-50 space-y-3">
            {notifications.map(notification => (
                <div 
                    key={notification.id} 
                    className="flex items-center bg-white dark:bg-gray-800 shadow-lg rounded-lg p-4 border border-gray-200 dark:border-gray-700 w-80 animate-slideIn"
                >
                    <Icon type="zap" className="text-purple-500 me-3" />
                    <p className="text-sm text-gray-800 dark:text-gray-200">{notification.message}</p>
                </div>
            ))}
        </div>
    );
};