export type ContentType = 'Image' | 'Video' | 'Carousel' | 'Reel' | 'Stories' | 'Poll' | 'Text' | 'Live Stream';
export type Platform = 'Instagram' | 'Twitter' | 'YouTube' | 'Facebook' | 'TikTok';
export type PostStatus = 'Planning' | 'In Production' | 'Under Review' | 'Published' | 'Cancelled';

export interface Post {
  id: string;
  title: string;
  description: string;
  contentType: ContentType;
  platform: Platform[];
  status: PostStatus;
  publishDate: string;
  followers: number;
  reach: number;
  impressions: number;
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  materialLink?: string;
  notes?: string;
}

export interface WeeklyInsight {
  weekStart: string;
  insights: string;
}

export interface MonthlyKPI {
  id: string;
  month: string;
  targetReachPerPost: number;
  targetERPerPost: number;
  targetPostCount: number;
  notes?: string;
}
