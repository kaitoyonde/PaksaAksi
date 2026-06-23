/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type IssueStage = 'pending' | 'reported' | 'acknowledged' | 'resolved';

export type IssueSubStatus = 
  | 'pending_moderation'   // Stage 0/1: Freshly reported, waiting for admin or verify votes
  | 'pending_verification' // Stage 1: Active in community verification queue
  | 'validated'            // Stage 1 - Orange: Active on public feed
  | 'pending_gov_approval' // Stage 2 transitional: citizen added proof, awaiting admin approval
  | 'acknowledged'         // Stage 2 - Blue: Government Promise approved & countdown active
  | 'pending_resolution_approval' // Stage 3 transitional: citizen uploaded fix, awaiting admin or 3 votes
  | 'pending_confirmation' // Stage 3 - Green: Active local sign-off voting
  | 'fully_resolved';      // Stage 3 - Green: Confirmed resolved

export interface GovernmentPromise {
  screenshotUrl?: string;
  tweetUrl?: string;
  promisedDate: string;
  sourceName: string;
  notes?: string;
  isApproved?: boolean; // admin moderation approval
}

export interface ResolutionData {
  beforeImageUrl: string;
  afterImageUrl: string;
  communityVotesYes: number;
  communityVotesNo: number;
  userVoted?: 'yes' | 'no';
  notes?: string;
  isApproved?: boolean; // admin moderation approval
}

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  category: 'Infrastruktur' | 'Pelanggaran' | 'Lingkungan' | 'Keamanan' | 'Lalu Lintas';
  reporterName: string;
  avatarUrl: string;
  distanceMetres: number;
  timestamp: string;
  locationName: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  stage: IssueStage;
  subStatus: IssueSubStatus;
  verificationsCount: number;
  verifiedByMe: boolean;
  followedByMe?: boolean;
  district: 'Bogor Utara' | 'Bogor Timur' | 'Bogor Tengah' | 'Bogor Barat' | 'Bogor Selatan' | 'Tanah Sareal';
  reporterIpBlocked?: boolean; // simulation of ip ban
  reporterUserId?: string; // used for blocking user
  isApprovedByAdmin?: boolean; // Manual verify bypass
  governmentPromise?: GovernmentPromise;
  resolutionData?: ResolutionData;
}
