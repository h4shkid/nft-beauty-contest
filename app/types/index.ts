export interface NFTData {
  id: number
  tokenId: number
  imageUrl: string
  name?: string
  eloRating: number
  uncertainty: number
  totalVotes: number
  wins: number
  losses: number
  draws: number
}

export interface ComparisonPair {
  id: string
  firstNFT: NFTData
  secondNFT: NFTData
  contestId: number
}

export interface UserStats {
  id: string
  consensusScore: number
  discoveryScore: number
  volumeScore: number
  totalScore: number
  totalVotes: number
  currentStreak: number
  maxStreak: number
  badges: BadgeType[]
}

export enum BadgeType {
  ORACLE = 'ORACLE',
  TASTEMAKER = 'TASTEMAKER',
  MARATHON = 'MARATHON',
  CONTRARIAN = 'CONTRARIAN',
  SPEED_DEMON = 'SPEED_DEMON',
  STREAK_MASTER = 'STREAK_MASTER'
}

export interface VoteSubmission {
  comparisonId: string
  choice: 'FIRST' | 'SECOND' | 'SKIP'
  timeTaken: number
}