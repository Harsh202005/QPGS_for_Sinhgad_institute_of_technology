/**
 * Offline Cache Manager
 * Caches only data the current user should have access to
 * - Questions from assigned subjects/department only
 * - User's own papers and templates
 * Respects Firestore security rules
 */

import { getDocs, collection, query, where } from 'firebase/firestore';
import { db } from '../firebase/config';

const CACHE_KEYS = {
  QUESTIONS: 'qpgs_cache_questions',
  PAPERS: 'qpgs_cache_papers',
  TEMPLATES: 'qpgs_cache_templates',
  SUBJECTS: 'qpgs_cache_subjects',
};

const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Cache data with timestamp
 */
function setCacheWithTimestamp(key, data) {
  const cached = {
    data,
    timestamp: Date.now(),
  };
  localStorage.setItem(key, JSON.stringify(cached));
}

/**
 * Get cached data if not expired
 */
function getCacheIfValid(key) {
  const item = localStorage.getItem(key);
  if (!item) return null;

  try {
    const { data, timestamp } = JSON.parse(item);
    if (Date.now() - timestamp > CACHE_DURATION) {
      localStorage.removeItem(key);
      return null;
    }
    return data;
  } catch (error) {
    console.error('Cache parsing error:', error);
    return null;
  }
}

/**
 * Cache questions accessible to user
 * Only caches questions from:
 * - User's assigned subjects
 * - User's department
 */
export async function cacheAccessibleQuestions(user) {
  if (!user || !user.uid) {
    console.warn('Cannot cache: No user');
    return;
  }

  try {
    console.log('📚 Caching accessible questions for:', user.email);

    // Get all questions
    const questionsRef = collection(db, 'questions');
    const snapshots = await getDocs(questionsRef);

    const filteredQuestions = [];

    snapshots.forEach((doc) => {
      const q = doc.data();

      // Include if:
      // 1. Subject is in user's assigned subjects (case-insensitive), OR
      // 2. Department matches user's department (case-insensitive)
      const isAssignedSubject =
        user.assignedSubjects &&
        user.assignedSubjects.some(s => s.toLowerCase() === (q.Subject || q.subject || '').toLowerCase());

      const isDepartmentMatch =
        user.department &&
        (q.Department || q.department || '').toLowerCase() === user.department.toLowerCase();

      if (isAssignedSubject || isDepartmentMatch) {
        filteredQuestions.push({ id: doc.id, ...q });
      }
    });

    setCacheWithTimestamp(CACHE_KEYS.QUESTIONS, filteredQuestions);
    console.log(`✅ Cached ${filteredQuestions.length} accessible questions (out of ${snapshots.size} total)`);
  } catch (error) {
    console.error('❌ Failed to cache questions:', error);
  }
}

/**
 * Cache user's papers
 * Only caches papers owned by current user
 */
export async function cacheUserPapers(userId) {
  if (!userId) {
    console.warn('Cannot cache: No user ID');
    return;
  }

  try {
    console.log('📋 Caching user papers for:', userId);

    const papersRef = collection(db, 'papers');
    const papersQuery = query(papersRef, where('userId', '==', userId));
    const snapshots = await getDocs(papersQuery);

    const papers = [];
    snapshots.forEach((doc) => {
      papers.push({ id: doc.id, ...doc.data() });
    });

    setCacheWithTimestamp(CACHE_KEYS.PAPERS, papers);
    console.log(`✅ Cached ${papers.length} papers`);
  } catch (error) {
    console.error('❌ Failed to cache papers:', error);
  }
}

/**
 * Cache user's templates
 */
export async function cacheUserTemplates(userId) {
  if (!userId) {
    console.warn('Cannot cache: No user ID');
    return;
  }

  try {
    console.log('📄 Caching user templates for:', userId);

    const templatesRef = collection(db, 'templates');
    const templatesQuery = query(templatesRef, where('userId', '==', userId));
    const snapshots = await getDocs(templatesQuery);

    const templates = [];
    snapshots.forEach((doc) => {
      templates.push({ id: doc.id, ...doc.data() });
    });

    setCacheWithTimestamp(CACHE_KEYS.TEMPLATES, templates);
    console.log(`✅ Cached ${templates.length} templates`);
  } catch (error) {
    console.error('❌ Failed to cache templates:', error);
  }
}

/**
 * Cache all subjects (public read)
 */
export async function cacheSubjects() {
  try {
    console.log('📚 Caching subjects...');

    const subjectsRef = collection(db, 'subjects');
    const snapshots = await getDocs(subjectsRef);

    const subjects = [];
    snapshots.forEach((doc) => {
      subjects.push({ id: doc.id, ...doc.data() });
    });

    setCacheWithTimestamp(CACHE_KEYS.SUBJECTS, subjects);
    console.log(`✅ Cached ${subjects.length} subjects`);
  } catch (error) {
    console.error('❌ Failed to cache subjects:', error);
  }
}

/**
 * Cache all accessible data for user
 * Called when user logs in
 */
export async function cacheUserData(user) {
  if (!user || !user.uid) return;

  try {
    console.log('💾 Starting offline data cache for:', user.email);

    // Cache in parallel
    await Promise.all([
      cacheAccessibleQuestions(user),
      cacheUserPapers(user.uid),
      cacheUserTemplates(user.uid),
      cacheSubjects(),
    ]);

    console.log('✅ Offline data cache complete');
  } catch (error) {
    console.error('❌ Error caching offline data:', error);
  }
}

/**
 * Get cached questions
 */
export function getCachedQuestions() {
  return getCacheIfValid(CACHE_KEYS.QUESTIONS) || [];
}

/**
 * Get cached papers
 */
export function getCachedPapers() {
  return getCacheIfValid(CACHE_KEYS.PAPERS) || [];
}

/**
 * Get cached templates
 */
export function getCachedTemplates() {
  return getCacheIfValid(CACHE_KEYS.TEMPLATES) || [];
}

/**
 * Get cached subjects
 */
export function getCachedSubjects() {
  return getCacheIfValid(CACHE_KEYS.SUBJECTS) || [];
}

/**
 * Clear all offline cache
 */
export function clearOfflineCache() {
  Object.values(CACHE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });
  console.log('🗑️ Offline cache cleared');
}

/**
 * Get cache statistics for display in settings
 * Shows stats for all cached collections
 */
export async function getOfflineCacheStats(user) {
  try {
    const cachedQuestions = getCachedQuestions();
    const cachedPapers = getCachedPapers();
    const cachedTemplates = getCachedTemplates();
    const cachedSubjects = getCachedSubjects();

    // If no user, just return cached counts
    if (!user || !user.uid) {
      return {
        questions: { cached: cachedQuestions.length, total: cachedQuestions.length },
        papers: { cached: cachedPapers.length, total: cachedPapers.length },
        templates: { cached: cachedTemplates.length, total: cachedTemplates.length },
        subjects: { cached: cachedSubjects.length, total: cachedSubjects.length },
        // Backward compat
        cached: cachedQuestions.length,
        total: cachedQuestions.length,
      };
    }

    // Count total accessible questions (user's subject + department)
    let accessibleCount = 0;
    try {
      const allQuestionsRef = collection(db, 'questions');
      const allQuestions = await getDocs(allQuestionsRef);

      allQuestions.forEach((doc) => {
        const q = doc.data();

        const isAssignedSubject =
          user.assignedSubjects &&
          user.assignedSubjects.some(s => s.toLowerCase() === (q.Subject || q.subject || '').toLowerCase());

        const isDepartmentMatch =
          user.department &&
          (q.Department || q.department || '').toLowerCase() === user.department.toLowerCase();

        if (isAssignedSubject || isDepartmentMatch) {
          accessibleCount++;
        }
      });
    } catch {
      // Firestore unreachable - use cached count as fallback
      accessibleCount = cachedQuestions.length;
    }

    return {
      questions: { cached: cachedQuestions.length, total: accessibleCount },
      papers: { cached: cachedPapers.length, total: cachedPapers.length },
      templates: { cached: cachedTemplates.length, total: cachedTemplates.length },
      subjects: { cached: cachedSubjects.length, total: cachedSubjects.length },
      // Backward compat
      cached: cachedQuestions.length,
      total: accessibleCount,
    };
  } catch (error) {
    console.error('Failed to get cache stats:', error);
    return {
      questions: { cached: 0, total: 0 },
      papers: { cached: 0, total: 0 },
      templates: { cached: 0, total: 0 },
      subjects: { cached: 0, total: 0 },
      cached: 0,
      total: 0,
    };
  }
}
