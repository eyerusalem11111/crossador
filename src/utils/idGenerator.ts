import { safeStorage, getPersistedDeletedIds, isRecordDeletedByMap } from './safeStorage';

export function sanitizeJobTitle(title: string | undefined | null): string {
  if (!title) return '';
  return String(title)
    .replace(/\bTutorinng\b/gi, (match) => (match[0] === 'T' ? 'Tutoring' : 'tutoring'))
    .replace(/tutorin+g/gi, (match) => (match[0] === 'T' ? 'Tutoring' : 'tutoring'))
    .trim();
}

export function formatShortTutorId(id: string | undefined | null, fallbackIndex?: number): string {
  if (!id) {
    const seq = (fallbackIndex ?? 0) + 1;
    return `AT${String(seq).padStart(3, '0')}`;
  }
  const clean = String(id).trim();
  const match = clean.match(/^AT(\d+)$/i);
  if (match) {
    const num = parseInt(match[1], 10);
    if (!isNaN(num)) {
      return `AT${String(num).padStart(3, '0')}`;
    }
  }
  const seq = (fallbackIndex ?? 0) + 1;
  return `AT${String(seq).padStart(3, '0')}`;
}

export function formatShortParentId(id: string | undefined | null, fallbackIndex?: number): string {
  if (!id) {
    const seq = (fallbackIndex ?? 0) + 1;
    return `AP${String(seq).padStart(3, '0')}`;
  }
  const clean = String(id).trim();
  const match = clean.match(/^AP(\d+)$/i);
  if (match) {
    const num = parseInt(match[1], 10);
    if (!isNaN(num)) {
      return `AP${String(num).padStart(3, '0')}`;
    }
  }
  const seq = (fallbackIndex ?? 0) + 1;
  return `AP${String(seq).padStart(3, '0')}`;
}

export function formatShortJobId(id: string | undefined | null, fallbackIndex?: number): string {
  if (!id) {
    return `job${String((fallbackIndex ?? 0) + 1).padStart(3, '0')}`;
  }
  const clean = String(id).trim();
  const match = clean.match(/^job(\d+)$/i);
  if (match) {
    const num = parseInt(match[1], 10);
    if (!isNaN(num)) {
      return `job${String(num).padStart(3, '0')}`;
    }
  }
  if (typeof fallbackIndex === 'number' && fallbackIndex >= 0) {
    return `job${String(fallbackIndex + 1).padStart(3, '0')}`;
  }
  return `job${String((fallbackIndex ?? 0) + 1).padStart(3, '0')}`;
}

export function getNextTutorId(existingTutors?: { id: string }[]): string {
  let highest = 0;
  const deletedMap = getPersistedDeletedIds();
  const checkList = (list: any[]) => {
    if (!Array.isArray(list)) return;
    for (const t of list) {
      if (!t || isRecordDeletedByMap(t, deletedMap)) continue;
      const m = String(t?.id || '').trim().match(/^AT(\d+)$/i);
      if (m) {
        const val = parseInt(m[1], 10);
        if (!isNaN(val) && val > highest) highest = val;
      }
    }
  };

  if (Array.isArray(existingTutors)) {
    checkList(existingTutors);
  } else {
    try {
      checkList(JSON.parse(safeStorage.getItem('ador_tutors') || '[]'));
      checkList(JSON.parse(safeStorage.getItem('ador_tutor_registrations') || '[]'));
      checkList(JSON.parse(safeStorage.getItem('ador_pending_registrations_v1') || '[]'));
      const portalState = JSON.parse(safeStorage.getItem('ador_portal_state') || '{}');
      checkList(portalState?.tutors || []);
      checkList(portalState?.tutorRegistrations || []);
    } catch {}
  }

  const nextNum = highest + 1;
  return `AT${String(nextNum).padStart(3, '0')}`;
}

export function getNextParentId(existingParents?: { id: string }[]): string {
  let highest = 0;
  const deletedMap = getPersistedDeletedIds();
  const checkList = (list: any[]) => {
    if (!Array.isArray(list)) return;
    for (const p of list) {
      if (!p || isRecordDeletedByMap(p, deletedMap)) continue;
      const m = String(p?.id || '').trim().match(/^AP(\d+)$/i);
      if (m) {
        const val = parseInt(m[1], 10);
        if (!isNaN(val) && val > highest) highest = val;
      }
    }
  };

  if (Array.isArray(existingParents)) {
    checkList(existingParents);
  } else {
    try {
      checkList(JSON.parse(safeStorage.getItem('ador_parent_registrations') || '[]'));
      checkList(JSON.parse(safeStorage.getItem('ador_pending_registrations_v1') || '[]'));
      const portalState = JSON.parse(safeStorage.getItem('ador_portal_state') || '{}');
      checkList(portalState?.parents || []);
      checkList(portalState?.parentRegistrations || []);
    } catch {}
  }

  const nextNum = highest + 1;
  return `AP${String(nextNum).padStart(3, '0')}`;
}

export function getNextJobId(existingJobs?: { id: string }[]): string {
  let highest = 0;
  const deletedMap = getPersistedDeletedIds();
  const checkList = (list: any[]) => {
    if (!Array.isArray(list)) return;
    for (const j of list) {
      if (!j || isRecordDeletedByMap(j, deletedMap)) continue;
      const m = String(j?.id || '').trim().match(/^job(\d+)$/i);
      if (m) {
        const val = parseInt(m[1], 10);
        if (!isNaN(val) && val > highest) highest = val;
      }
    }
  };

  if (Array.isArray(existingJobs)) {
    checkList(existingJobs);
  } else {
    try {
      checkList(JSON.parse(safeStorage.getItem('ador_jobs') || '[]'));
      checkList(JSON.parse(safeStorage.getItem('ador_portal_state') || '{}')?.jobs || []);
    } catch {}
  }

  const nextNum = highest + 1;
  return `job${String(nextNum).padStart(3, '0')}`;
}

export function buildEmailBoundTutorId(email: string | undefined | null, existingTutors?: { id: string; email?: string }[]): string {
  const clean = String(email || '').trim().toLowerCase();
  const deletedMap = getPersistedDeletedIds();
  if (!clean) return getNextTutorId(existingTutors);

  const searchList = (list: any[]): string | null => {
    if (!Array.isArray(list)) return null;
    const found = list.find(
      (t) => t && !isRecordDeletedByMap(t, deletedMap) && String(t.email || '').trim().toLowerCase() === clean
    );
    if (found?.id && /^AT\d+$/i.test(String(found.id).trim())) {
      return formatShortTutorId(found.id);
    }
    return null;
  };

  if (Array.isArray(existingTutors)) {
    const matched = searchList(existingTutors);
    if (matched) return matched;
    return getNextTutorId(existingTutors);
  }

  try {
    const combined = [
      ...(JSON.parse(safeStorage.getItem('ador_tutors') || '[]') || []),
      ...(JSON.parse(safeStorage.getItem('ador_tutor_registrations') || '[]') || []),
    ];
    const matched = searchList(combined);
    if (matched) return matched;
  } catch {}
  return getNextTutorId(existingTutors);
}

export function buildEmailBoundParentId(email: string | undefined | null, existingParents?: { id: string; email?: string }[]): string {
  const clean = String(email || '').trim().toLowerCase();
  const deletedMap = getPersistedDeletedIds();
  if (!clean) return getNextParentId(existingParents);

  const searchList = (list: any[]): string | null => {
    if (!Array.isArray(list)) return null;
    const found = list.find(
      (p) => p && !isRecordDeletedByMap(p, deletedMap) && String(p.email || '').trim().toLowerCase() === clean
    );
    if (found?.id && /^AP\d+$/i.test(String(found.id).trim())) {
      return formatShortParentId(found.id);
    }
    return null;
  };

  if (Array.isArray(existingParents)) {
    const matched = searchList(existingParents);
    if (matched) return matched;
    return getNextParentId(existingParents);
  }

  try {
    const savedParents = JSON.parse(safeStorage.getItem('ador_parent_registrations') || '[]') || [];
    const matched = searchList(savedParents);
    if (matched) return matched;
  } catch {}
  return getNextParentId(existingParents);
}

export function reindexCollection<T extends { id: string }>(list: T[], prefix: 'AP' | 'AT' | 'job'): T[] {
  if (!Array.isArray(list)) return [];
  return list.map((item, index) => {
    const seq = index + 1;
    const newId = prefix === 'job'
      ? `job${String(seq).padStart(3, '0')}`
      : `${prefix}${String(seq).padStart(3, '0')}`;
    return { ...item, id: newId };
  });
}
