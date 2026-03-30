import React from 'react';
import { useOfflineStatus } from '../hooks/useOfflineStatus';
import './OfflineIndicator.css';

/**
 * OfflineIndicator Component
 * Displays at the bottom of the screen when device is offline
 * Shows last sync time and connection status
 */
export function OfflineIndicator() {
  const { isOnline, lastSyncTime } = useOfflineStatus();

  if (isOnline) return null; // Hidden when online

  const lastSyncText = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(lastSyncTime);

  return (
    <div className="offline-indicator">
      <div className="offline-content">
        <span className="offline-icon">📡</span>
        <div className="offline-text">
          <p className="offline-title">You're offline</p>
          <p className="offline-subtitle">Last synced: {lastSyncText}</p>
        </div>
      </div>
    </div>
  );
}
