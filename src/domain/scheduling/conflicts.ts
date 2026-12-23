import type { ResourceAssignment } from '@/types';

export interface DateRange {
  startDate: string;
  endDate: string;
}

export function rangesOverlap(a: DateRange, b: DateRange): boolean {
  const aStart = new Date(a.startDate).getTime();
  const aEnd = new Date(a.endDate).getTime();
  const bStart = new Date(b.startDate).getTime();
  const bEnd = new Date(b.endDate).getTime();
  if ([aStart, aEnd, bStart, bEnd].some(Number.isNaN)) return false;
  return aStart <= bEnd && bStart <= aEnd;
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  conflictingAssignments: ResourceAssignment[];
}

export function checkResourceConflict(
  existingAssignments: ResourceAssignment[],
  resourceType: ResourceAssignment['resourceType'],
  resourceId: string,
  startDate: string,
  endDate: string,
  excludeBookingId?: string
): ConflictCheckResult {
  const conflicts = existingAssignments.filter((a) => {
    if (a.status === 'Released' || a.status === 'Completed') return false;
    if (a.resourceType !== resourceType || a.resourceId !== resourceId) return false;
    if (excludeBookingId && a.bookingId === excludeBookingId) return false;
    return rangesOverlap({ startDate: a.startDate, endDate: a.endDate }, { startDate, endDate });
  });

  return {
    hasConflict: conflicts.length > 0,
    conflictingAssignments: conflicts,
  };
}
