/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CivicIssue } from '../types';
import { db } from './client';

/**
 * Fetch current public verification threshold.
 */
export async function getThreshold(): Promise<number> {
  return db.getThreshold();
}

/**
 * Save public verification threshold config.
 */
export async function saveThreshold(val: number): Promise<number> {
  db.saveThreshold(val);
  return val;
}

/**
 * Fetch list of regional active moderators.
 */
export async function getModerators(): Promise<any[]> {
  return db.getModerators();
}

/**
 * Save / Sync list of regional moderators.
 */
export async function saveModerators(mods: any[]): Promise<any[]> {
  db.saveModerators(mods);
  return mods;
}

/**
 * Fetch list of blocked citizens.
 */
export async function getBlockedUsers(): Promise<string[]> {
  return db.getBlockedUsers();
}

/**
 * Block a citizen, deleting all of their submitted records instantly.
 */
export async function blockUser(userId: string): Promise<{ blockedList: string[]; purgedIssuesCount: number }> {
  const list = db.getBlockedUsers();
  const updatedList = list.includes(userId) ? list : [...list, userId];
  db.saveBlockedUsers(updatedList);

  // Wipes issues posted by blocked reporter
  const issues = db.getIssues();
  const initialCount = issues.length;
  const filteredIssues = issues.filter((iss) => iss.reporterUserId !== userId);
  
  db.saveIssues(filteredIssues);
  const purgedIssuesCount = initialCount - filteredIssues.length;

  return { blockedList: updatedList, purgedIssuesCount };
}

/**
 * Admin approves a report directly. (Bypass vote verification)
 */
export async function approveReport(id: string): Promise<CivicIssue> {
  const issues = db.getIssues();
  let updatedIssue: CivicIssue | null = null;

  const newList = issues.map((issue) => {
    if (issue.id === id) {
      updatedIssue = {
        ...issue,
        stage: 'reported' as const,
        subStatus: 'validated' as const,
        isApprovedByAdmin: true,
      };
      return updatedIssue;
    }
    return issue;
  });

  if (updatedIssue) {
    db.saveIssues(newList);
    return updatedIssue;
  }
  throw new Error(`Issue with id ${id} not found.`);
}

/**
 * Reject and delete a report.
 */
export async function rejectReport(id: string): Promise<string> {
  const issues = db.getIssues();
  const newList = issues.filter((issue) => issue.id !== id);
  db.saveIssues(newList);
  return id;
}

/**
 * Moderator approves a submitted official government promise.
 */
export async function approveGovPromise(id: string): Promise<CivicIssue> {
  const issues = db.getIssues();
  let updatedIssue: CivicIssue | null = null;

  const newList = issues.map((issue) => {
    if (issue.id === id && issue.governmentPromise) {
      updatedIssue = {
        ...issue,
        stage: 'acknowledged' as const,
        subStatus: 'acknowledged' as const,
        governmentPromise: {
          ...issue.governmentPromise,
          isApproved: true,
        },
      };
      return updatedIssue;
    }
    return issue;
  });

  if (updatedIssue) {
    db.saveIssues(newList);
    return updatedIssue;
  }
  throw new Error(`Issue or government promise on id ${id} not found.`);
}

/**
 * Moderator rejects a submitted government promise.
 */
export async function rejectGovPromise(id: string): Promise<CivicIssue> {
  const issues = db.getIssues();
  let updatedIssue: CivicIssue | null = null;

  const newList = issues.map((issue) => {
    if (issue.id === id) {
      updatedIssue = {
        ...issue,
        subStatus: 'validated' as const,
        governmentPromise: undefined,
      };
      return updatedIssue;
    }
    return issue;
  });

  if (updatedIssue) {
    db.saveIssues(newList);
    return updatedIssue;
  }
  throw new Error(`Issue on id ${id} not found.`);
}

/**
 * Moderator approves the resolved work directly.
 */
export async function approveResolutionManually(id: string): Promise<CivicIssue> {
  const issues = db.getIssues();
  let updatedIssue: CivicIssue | null = null;

  const newList = issues.map((issue) => {
    if (issue.id === id && issue.resolutionData) {
      updatedIssue = {
        ...issue,
        subStatus: 'fully_resolved' as const,
        resolutionData: {
          ...issue.resolutionData,
          isApproved: true,
          communityVotesYes: Math.max(3, issue.resolutionData.communityVotesYes),
        },
      };
      return updatedIssue;
    }
    return issue;
  });

  if (updatedIssue) {
    db.saveIssues(newList);
    return updatedIssue;
  }
  throw new Error(`Issue or resolution data on id ${id} not found.`);
}
