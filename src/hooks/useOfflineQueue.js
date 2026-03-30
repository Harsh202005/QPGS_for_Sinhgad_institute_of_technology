import { useCallback, useEffect, useState } from 'react';
import { useOfflineStatus } from './useOfflineStatus';
import { queueOperation, getPendingCount } from '../utils/offlineQueue';
import { isSyncInProgress } from '../utils/syncManager';

/**
 * Hook for components to queue operations while offline
 * Returns methods to queue operations and track queue status
 */
export function useOfflineQueue() {
  const { isOnline } = useOfflineStatus();
  const [pendingCount, setPendingCount] = useState(0);
  const [syncError, setSyncError] = useState(null);

  // Update pending count
  useEffect(() => {
    const updateCount = async () => {
      const count = await getPendingCount();
      setPendingCount(count);
    };

    updateCount();

    // Listen for sync complete event
    const handleSyncComplete = (e) => {
      updateCount();
      setSyncError(null);
    };

    const handleSyncError = (e) => {
      setSyncError(e.detail?.error || 'Sync failed');
    };

    window.addEventListener('syncomplete', handleSyncComplete);
    window.addEventListener('operationsync', (e) => {
      if (e.detail?.status === 'failed') {
        setSyncError(e.detail.error);
      }
    });

    return () => {
      window.removeEventListener('syncomplete', handleSyncComplete);
      window.removeEventListener('operationsync', handleSyncError);
    };
  }, []);

  /**
   * Queue an operation
   * If online, executes immediately
   * If offline, saves to queue
   */
  const queueOp = useCallback(
    async (type, payload, executeIfOnline) => {
      if (isOnline && executeIfOnline) {
        // Execute immediately online
        return executeIfOnline(payload);
      } else if (!isOnline) {
        // Queue for later
        const opId = await queueOperation(type, payload);
        console.log('💾 Operation queued for sync:', opId);
        return { queued: true, id: opId };
      }
    },
    [isOnline]
  );

  return {
    queueOp,
    pendingCount,
    isOnline,
    isSyncing: isSyncInProgress(),
    syncError,
  };
}
