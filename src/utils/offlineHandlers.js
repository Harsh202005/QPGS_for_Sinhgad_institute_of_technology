/**
 * Offline Operation Handlers
 * Processes queued operations when device comes back online.
 * Each handler is registered with syncManager in App.js.
 */

import { db } from '../firebase/config';
import { doc, deleteDoc, updateDoc } from 'firebase/firestore';

/**
 * Handle DELETE_PAPER sync
 * Deletes a paper from Firestore that was queued while offline
 */
export async function handleDeletePaperOfflineSync(payload) {
  const { paperId } = payload;
  if (!paperId) throw new Error('DELETE_PAPER: Missing paperId');

  console.log('⏳ Syncing offline paper deletion:', paperId);
  await deleteDoc(doc(db, 'papers', paperId));
  console.log('✅ Paper deleted successfully:', paperId);
}

/**
 * Handle UPDATE_PROFILE sync
 * Updates user profile in Firestore that was queued while offline
 */
export async function handleUpdateProfileOfflineSync(payload) {
  const { uid, updates } = payload;
  if (!uid) throw new Error('UPDATE_PROFILE: Missing uid');
  if (!updates || Object.keys(updates).length === 0) throw new Error('UPDATE_PROFILE: Missing updates');

  console.log('⏳ Syncing offline profile update for:', uid);
  await updateDoc(doc(db, 'users', uid), updates);
  console.log('✅ Profile updated successfully:', uid);
}

/**
 * Handle UPDATE_SETTINGS sync
 * Updates user notification preferences in Firestore
 */
export async function handleUpdateSettingsOfflineSync(payload) {
  const { uid, notifications } = payload;
  if (!uid) throw new Error('UPDATE_SETTINGS: Missing uid');
  if (!notifications) throw new Error('UPDATE_SETTINGS: Missing notifications');

  console.log('⏳ Syncing offline settings update for:', uid);
  await updateDoc(doc(db, 'users', uid), { notifications });
  console.log('✅ Settings updated successfully:', uid);
}
