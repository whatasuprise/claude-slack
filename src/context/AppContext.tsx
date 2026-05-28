'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Post, WeeklyInsight, MonthlyKPI } from '@/lib/types';
import { samplePosts, sampleWeeklyInsights, sampleKPIs } from '@/lib/data';

interface AppContextValue {
  posts: Post[];
  weeklyInsights: WeeklyInsight[];
  kpis: MonthlyKPI[];
  addPost: (post: Post) => void;
  updatePost: (post: Post) => void;
  deletePost: (id: string) => void;
  updateWeeklyInsight: (insight: WeeklyInsight) => void;
  updateKPI: (kpi: MonthlyKPI) => void;
  addKPI: (kpi: MonthlyKPI) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [weeklyInsights, setWeeklyInsights] = useState<WeeklyInsight[]>([]);
  const [kpis, setKpis] = useState<MonthlyKPI[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedPosts = localStorage.getItem('sns_posts');
      const storedInsights = localStorage.getItem('sns_weekly_insights');
      const storedKpis = localStorage.getItem('sns_kpis');

      setPosts(storedPosts ? JSON.parse(storedPosts) : samplePosts);
      setWeeklyInsights(storedInsights ? JSON.parse(storedInsights) : sampleWeeklyInsights);
      setKpis(storedKpis ? JSON.parse(storedKpis) : sampleKPIs);
    } catch {
      setPosts(samplePosts);
      setWeeklyInsights(sampleWeeklyInsights);
      setKpis(sampleKPIs);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem('sns_posts', JSON.stringify(posts));
  }, [posts, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem('sns_weekly_insights', JSON.stringify(weeklyInsights));
  }, [weeklyInsights, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem('sns_kpis', JSON.stringify(kpis));
  }, [kpis, loaded]);

  const addPost = (post: Post) => setPosts((prev) => [...prev, post]);

  const updatePost = (post: Post) =>
    setPosts((prev) => prev.map((p) => (p.id === post.id ? post : p)));

  const deletePost = (id: string) =>
    setPosts((prev) => prev.filter((p) => p.id !== id));

  const updateWeeklyInsight = (insight: WeeklyInsight) =>
    setWeeklyInsights((prev) => {
      const exists = prev.find((i) => i.weekStart === insight.weekStart);
      if (exists) {
        return prev.map((i) => (i.weekStart === insight.weekStart ? insight : i));
      }
      return [...prev, insight];
    });

  const updateKPI = (kpi: MonthlyKPI) =>
    setKpis((prev) => prev.map((k) => (k.id === kpi.id ? kpi : k)));

  const addKPI = (kpi: MonthlyKPI) => setKpis((prev) => [...prev, kpi]);

  if (!loaded) return null;

  return (
    <AppContext.Provider
      value={{ posts, weeklyInsights, kpis, addPost, updatePost, deletePost, updateWeeklyInsight, updateKPI, addKPI }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
