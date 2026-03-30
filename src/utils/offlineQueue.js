/**
 * Offline Queue Manager
 * Stores pending operations in IndexedDB and provides access methods
 * Operations: generatePaper, uploadQuestion, approveQuestion
 */

const DB_NAME = 'qpgs-offline';
const DB_VERSION = 1;
const STORE_NAME = 'operations';

let db = null;

/**
 * Initialize IndexedDB
 */
export async function initOfflineQueue() {
  if (db) return db;

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('type', 'type', { unique: false });
        store.createIndex('status', 'status', { unique: false });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
  });
}

/**
 * Add operation to offline queue
 * @param {string} type - Operation type (GENERATE_PAPER, UPLOAD_QUESTION, APPROVE_QUESTION)
 * @param {object} payload - Operation data
 * @returns {Promise<string>} Operation ID
 */
export async function queueOperation(type, payload) {
  await initOfflineQueue();

  const id = `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const operation = {
    id,
    type,
    payload,
    timestamp: Date.now(),
    retries: 0,
    status: 'pending', // pending, processing, completed, failed
    error: null,
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.add(operation);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      console.log('📝 Operation queued:', id, type);
      resolve(id);
    };
  });
}

/**
 * Get all pending operations
 * @returns {Promise<array>} Array of pending operations
 */
export async function getPendingOperations() {
  await initOfflineQueue();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('status');
    const request = index.getAll('pending');

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

/**
 * Get single operation by ID
 * @param {string} id - Operation ID
 * @returns {Promise<object>} Operation details
 */
export async function getOperation(id) {
  await initOfflineQueue();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

/**
 * Update operation status
 * @param {string} id - Operation ID
 * @param {string} status - New status (pending, processing, completed, failed)
 * @param {string|null} error - Error message if failed
 */
export async function updateOperation(id, status, error = null) {
  await initOfflineQueue();

  const operation = await getOperation(id);
  if (!operation) return;

  operation.status = status;
  if (error) operation.error = error;
  if (status === 'processing') operation.retries++;

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(operation);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(operation);
  });
}

/**
 * Remove operation from queue
 * @param {string} id - Operation ID
 */
export async function removeOperation(id) {
  await initOfflineQueue();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      console.log('✅ Operation removed from queue:', id);
      resolve();
    };
  });
}

/**
 * Clear all operations from queue
 */
export async function clearQueue() {
  await initOfflineQueue();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      console.log('🗑️ Queue cleared');
      resolve();
    };
  });
}

/**
 * Count pending operations
 * @returns {Promise<number>} Count of pending operations
 */
export async function getPendingCount() {
  const pending = await getPendingOperations();
  return pending.length;
}
