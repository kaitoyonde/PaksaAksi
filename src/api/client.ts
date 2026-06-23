/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CivicIssue } from '../types';
import { INITIAL_ISSUES } from '../mockData';

/**
 * Centrally managed local storage backend to simulate persistent database state.
 */
export const db = {
  getIssues(): CivicIssue[] {
    try {
      const saved = localStorage.getItem('civicwatch_issues_v3');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed reading storage database:', e);
    }
    // Seed default issues if empty
    this.saveIssues(INITIAL_ISSUES);
    return INITIAL_ISSUES;
  },

  saveIssues(issues: CivicIssue[]): void {
    try {
      localStorage.setItem('civicwatch_issues_v3', JSON.stringify(issues));
    } catch (e) {
      console.error('Failed writing storage database:', e);
    }
  },

  getThreshold(): number {
    try {
      const saved = localStorage.getItem('civicwatch_threshold');
      return saved ? parseInt(saved, 10) : 5;
    } catch (e) {
      return 5;
    }
  },

  saveThreshold(threshold: number): void {
    localStorage.setItem('civicwatch_threshold', threshold.toString());
  },

  getBlockedUsers(): string[] {
    try {
      const saved = localStorage.getItem('civicwatch_blocked_users');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  },

  saveBlockedUsers(users: string[]): void {
    localStorage.setItem('civicwatch_blocked_users', JSON.stringify(users));
  },

  getModerators(): any[] {
    try {
      const saved = localStorage.getItem('civicwatch_moderators');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    const defaultMods = [
      { id: 'mod-1', name: 'Kang Dani', district: 'Bogor Tengah', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100', role: 'Moderator Daerah' },
      { id: 'mod-2', name: 'Teh Laras', district: 'Bogor Timur', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100', role: 'Moderator Daerah' },
      { id: 'mod-3', name: 'Asep Sentinel', district: 'Bogor Utara', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100', role: 'Moderator Daerah' },
      { id: 'mod-4', name: 'Pak Bambang', district: 'Bogor Barat', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100', role: 'Moderator Daerah' },
      { id: 'mod-5', name: 'Bu Endang', district: 'Bogor Selatan', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100', role: 'Moderator Daerah' },
      { id: 'mod-6', name: 'Suryana', district: 'Tanah Sareal', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=100', role: 'Moderator Daerah' },
    ];
    this.saveModerators(defaultMods);
    return defaultMods;
  },

  saveModerators(mods: any[]): void {
    localStorage.setItem('civicwatch_moderators', JSON.stringify(mods));
  }
};
