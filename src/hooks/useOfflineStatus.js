import { useEffect, useState } from 'react';

/**
 * Hook to detect online/offline status
 * Returns: { isOnline, lastSyncTime }
 */
export function useOfflineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [lastSyncTime, setLastSyncTime] = useState(new Date());

  useEffect(() => {
    // Update last sync time when coming online
    if (isOnline) {
      setLastSyncTime(new Date());
    }

    const handleOnline = () => {
      setIsOnline(true);
      setLastSyncTime(new Date());
      console.log('✅ Back online');
    };

    const handleOffline = () => {
      setIsOnline(false);
      console.log('❌ Gone offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isOnline]);

  return { isOnline, lastSyncTime };
}
