export type TimeRange = '7d' | '30d' | '90d' | '1y';

export type PlatformFilter = 'all' | 'web' | 'ios' | 'android';

export interface EngagementDataPoint {
  date: string;
  views: number;
  uniqueVisitors: number;
  upvotes: number;
  comments: number;
  shares: number;
  tipsAmount: number;
  engagementRate: number;
}

export interface SubscriptionDataPoint {
  date: string;
  freeUsers: number;
  proSubscribers: number;
  vipSubscribers: number;
  mrr: number; // Monthly Recurring Revenue ($)
  netNewSubs: number;
  churnRate: number; // percentage
}

export interface ContentPerformanceItem {
  id: string;
  title: string;
  type: 'template' | 'scanned_doc' | 'exclusive_media' | 'ai_preset';
  category: string;
  views: number;
  upvotes: number;
  conversionRate: number;
  revenue: number;
  downloads: number;
  tier: 'free' | 'pro' | 'vip';
  createdDate: string;
  aspectRatio: string;
  thumbnail: string;
}

export interface CategoryPerformance {
  category: string;
  views: number;
  revenue: number;
  conversionRate: number;
  shares: number;
}

export interface DeviceDistribution {
  device: 'Web Desktop' | 'iOS Mobile' | 'Android Mobile' | 'Tablet';
  share: number;
  activeUsers: number;
  growth: number;
}

export interface CanvasElement {
  id: string;
  type: 'text' | 'shape' | 'image' | 'badge' | 'scan';
  content?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  fontSize?: number;
  rotation?: number;
  opacity?: number;
  isLocked?: boolean;
  filter?: string;
}

export interface FeedPost {
  id: string;
  author: {
    name: string;
    handle: string;
    avatar: string;
    isVerified: boolean;
    isPro: boolean;
  };
  community: string; // e.g. "r/CanvaTemplates"
  title: string;
  contentSnippet: string;
  imageUrl?: string;
  upvotes: number;
  userVote: 1 | -1 | 0;
  commentsCount: number;
  tipsEarned: number;
  tierRequired: 'free' | 'pro' | 'vip';
  price?: number;
  timestamp: string;
  tags: string[];
}
