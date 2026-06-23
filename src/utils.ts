/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Baru saja';
  if (diffMins < 60) return `${diffMins} menit lalu`;
  if (diffHours < 24) return `${diffHours} jam lalu`;
  if (diffDays === 1) return 'Kemarin';
  return `${diffDays} hari lalu`;
}

export interface CountdownResult {
  label: string;
  isOverdue: boolean;
  daysRemaining: number;
}

export function getPromiseCountdown(dateString: string): CountdownResult {
  const promisedDate = new Date(dateString);
  const now = new Date();
  
  // Set times to midnight to calculate pure days difference
  promisedDate.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  
  const diffMs = promisedDate.getTime() - now.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      label: `Terlambat ${Math.abs(diffDays)} hari`,
      isOverdue: true,
      daysRemaining: diffDays
    };
  } else if (diffDays === 0) {
    return {
      label: 'Batas Janji: Hari Ini!',
      isOverdue: false,
      daysRemaining: 0
    };
  } else {
    return {
      label: `${diffDays} Hari Tersisa`,
      isOverdue: false,
      daysRemaining: diffDays
    };
  }
}
