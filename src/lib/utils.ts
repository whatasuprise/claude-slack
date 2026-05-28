import { Post } from './types';
import { startOfWeek, format, addDays, parseISO } from 'date-fns';

export function calcER(post: Post): number {
  if (!post.followers || post.followers === 0) return 0;
  return ((post.likes + post.comments + post.saves) / post.followers) * 100;
}

export function formatNumber(n: number): string {
  if (n >= 1000) {
    return (n / 1000).toFixed(1) + 'K';
  }
  return n.toLocaleString();
}

export function formatER(er: number): string {
  return er.toFixed(2) + '%';
}

export function getWeekStart(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const monday = startOfWeek(d, { weekStartsOn: 1 });
  return format(monday, 'yyyy-MM-dd');
}

export function getWeekRange(weekStart: string): string {
  const start = parseISO(weekStart);
  const end = addDays(start, 6);
  const startFmt = format(start, 'MMM d');
  const endFmt = format(end, 'MMM d');
  return `${startFmt} – ${endFmt}`;
}

export function getKPIStatus(actual: number, target: number): 'green' | 'yellow' | 'red' | 'none' {
  if (target === 0) return 'none';
  if (actual === 0) return 'none';
  const ratio = actual / target;
  if (ratio >= 0.9) return 'green';
  if (ratio >= 0.7) return 'yellow';
  return 'red';
}

export function getPostsForWeek(posts: Post[], weekStart: string): Post[] {
  const start = parseISO(weekStart);
  const end = addDays(start, 6);
  return posts.filter((p) => {
    if (!p.publishDate) return false;
    const d = parseISO(p.publishDate);
    return d >= start && d <= end;
  });
}

export function getPostsForMonth(posts: Post[], month: string): Post[] {
  return posts.filter((p) => p.publishDate && p.publishDate.startsWith(month));
}

export interface MonthStats {
  avgReach: number;
  avgER: number;
  postCount: number;
  totalLikes: number;
  totalComments: number;
  totalSaves: number;
  totalShares: number;
}

export function getMonthStats(posts: Post[]): MonthStats {
  const published = posts.filter((p) => p.status === 'Published');
  const postCount = published.length;
  if (postCount === 0) {
    return { avgReach: 0, avgER: 0, postCount: 0, totalLikes: 0, totalComments: 0, totalSaves: 0, totalShares: 0 };
  }
  const totalLikes = published.reduce((s, p) => s + p.likes, 0);
  const totalComments = published.reduce((s, p) => s + p.comments, 0);
  const totalSaves = published.reduce((s, p) => s + p.saves, 0);
  const totalShares = published.reduce((s, p) => s + p.shares, 0);
  const avgReach = published.reduce((s, p) => s + p.reach, 0) / postCount;
  const avgER = published.reduce((s, p) => s + calcER(p), 0) / postCount;
  return { avgReach, avgER, postCount, totalLikes, totalComments, totalSaves, totalShares };
}

export function getWeekStats(posts: Post[]): MonthStats {
  return getMonthStats(posts);
}
