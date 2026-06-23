/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CivicIssue, GovernmentPromise } from '../types';
import { db } from './client';

/**
 * Fetch all active issues in the community.
 */
export async function getIssues(): Promise<CivicIssue[]> {
  return db.getIssues();
}

/**
 * Submit a new neighborhood civic issue.
 */
export async function createIssue(reportData: {
  title: string;
  description: string;
  category: CivicIssue['category'];
  locationName: string;
  imageUrl: string;
  district: CivicIssue['district'];
  reporterUserId?: string;
}): Promise<CivicIssue> {
  const issues = db.getIssues();
  const reporterIpId = reportData.reporterUserId || 'user-' + Math.random().toString(36).substring(2, 9);
  
  const newReport: CivicIssue = {
    id: `issue-${Date.now()}`,
    title: reportData.title,
    description: reportData.description,
    category: reportData.category,
    reporterName: 'Warga Mandiri',
    avatarUrl: `https://images.unsplash.com/photo-${
      ['1534528741775-53994a69daeb', '1507003211169-0a1dd7228f2d', '1494790108377-be9c29b29330'][
        Math.floor(Math.random() * 3)
      ]
    }?auto=format&fit=crop&q=80&w=100`,
    distanceMetres: Math.floor(Math.random() * 800) + 150,
    timestamp: new Date().toISOString(),
    locationName: reportData.locationName,
    latitude: -6.5971 + (Math.random() - 0.5) * 0.04,
    longitude: 106.7974 + (Math.random() - 0.5) * 0.04,
    imageUrl: reportData.imageUrl,
    stage: 'pending',
    subStatus: 'pending_moderation',
    verificationsCount: 1, // Author is automatically user count 1
    verifiedByMe: true,
    district: reportData.district || 'Bogor Tengah',
    reporterUserId: reporterIpId,
  };

  const updatedList = [newReport, ...issues];
  db.saveIssues(updatedList);
  return newReport;
}

/**
 * Upvote / Verify a civic issue (gaining citizen verification).
 */
export async function verifyIssue(id: string): Promise<{ issue: CivicIssue; currentThreshold: number }> {
  const issues = db.getIssues();
  const threshold = db.getThreshold();
  let updatedIssue: CivicIssue | null = null;

  const newList = issues.map((issue) => {
    if (issue.id === id) {
      if (issue.verifiedByMe) {
        updatedIssue = issue;
        return issue;
      }

      const updatedCount = issue.verificationsCount + 1;
      let nextStage = issue.stage;
      let nextSub = issue.subStatus;

      if (issue.stage === 'pending') {
        if (updatedCount >= threshold) {
          nextStage = 'reported';
          nextSub = 'validated';
        }
      } else if (issue.stage === 'reported' && issue.subStatus === 'pending_verification') {
        if (updatedCount >= threshold) {
          nextSub = 'validated';
        }
      }

      updatedIssue = {
        ...issue,
        verificationsCount: updatedCount,
        verifiedByMe: true,
        stage: nextStage,
        subStatus: nextSub,
      };
      return updatedIssue;
    }
    return issue;
  });

  if (newList && updatedIssue) {
    db.saveIssues(newList);
    return { issue: updatedIssue, currentThreshold: threshold };
  }
  
  throw new Error(`Issue with id ${id} not found.`);
}

/**
 * Submit official government response promise for verification/approval.
 */
export async function addGovResponse(id: string, promiseData: Omit<GovernmentPromise, 'isApproved'>): Promise<CivicIssue> {
  const issues = db.getIssues();
  let updatedIssue: CivicIssue | null = null;

  const newList = issues.map((issue) => {
    if (issue.id === id) {
      updatedIssue = {
        ...issue,
        subStatus: 'pending_gov_approval' as const,
        governmentPromise: {
          ...promiseData,
          isApproved: false,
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
  throw new Error(`Issue with id ${id} not found.`);
}

/**
 * Citizen uploads completed fix proof image for community verification.
 */
export async function addResolutionProof(id: string, resolutionData: { afterImageUrl: string; notes?: string }): Promise<CivicIssue> {
  const issues = db.getIssues();
  let updatedIssue: CivicIssue | null = null;

  const newList = issues.map((issue) => {
    if (issue.id === id) {
      updatedIssue = {
        ...issue,
        stage: 'resolved' as const,
        subStatus: 'pending_confirmation' as const,
        resolutionData: {
          beforeImageUrl: issue.imageUrl,
          afterImageUrl: resolutionData.afterImageUrl,
          communityVotesYes: 0,
          communityVotesNo: 0,
          notes: resolutionData.notes,
          isApproved: false,
          userVoted: undefined,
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
  throw new Error(`Issue with id ${id} not found.`);
}

/**
 * Vote on community verification of a submitted resolution.
 */
export async function voteResolution(id: string, vote: 'yes' | 'no'): Promise<{ issue: CivicIssue; reverted: boolean }> {
  const issues = db.getIssues();
  let updatedIssue: CivicIssue | null = null;
  let reverted = false;

  const newList = issues.map((issue) => {
    if (issue.id === id && issue.resolutionData) {
      if (vote === 'no') {
        reverted = true;
        updatedIssue = {
          ...issue,
          stage: 'reported' as const,
          subStatus: 'validated' as const,
          resolutionData: undefined,
        };
      } else {
        const updatedYesVotes = issue.resolutionData.communityVotesYes + 1;
        const isFullyResolved = updatedYesVotes >= 3;

        updatedIssue = {
          ...issue,
          subStatus: isFullyResolved ? ('fully_resolved' as const) : ('pending_confirmation' as const),
          resolutionData: {
            ...issue.resolutionData,
            communityVotesYes: updatedYesVotes,
            userVoted: 'yes' as const,
            isApproved: isFullyResolved ? true : false,
          },
        };
      }
      return updatedIssue;
    }
    return issue;
  });

  if (updatedIssue) {
    db.saveIssues(newList);
    return { issue: updatedIssue, reverted };
  }
  throw new Error(`Issue with id ${id} or resolution data not found.`);
}

/**
 * Toggle following status of a civic issue (wants to be notified on changes).
 */
export async function toggleFollowIssue(id: string): Promise<CivicIssue> {
  const issues = db.getIssues();
  let updatedIssue: CivicIssue | null = null;

  const newList = issues.map((issue) => {
    if (issue.id === id) {
      const followed = !issue.followedByMe;
      updatedIssue = {
        ...issue,
        followedByMe: followed,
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

