'use client';

import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react';
import { addDays, subDays, parseISO } from 'date-fns';
import { useAppContext } from '@/context/AppContext';
import MetricCard from '@/components/MetricCard';
import ProgressBar from '@/components/ProgressBar';
import Badge from '@/components/Badge';
import {
  getWeekStart,
  getWeekRange,
  getPostsForWeek,
  getWeekStats,
  formatNumber,
  formatER,
  calcER,
} from '@/lib/utils';

const TODAY = '2026-05-28';

export default function WeeklyPage() {
  const { posts, weeklyInsights, kpis, updateWeeklyInsight } = useAppContext();
  const [currentWeekStart, setCurrentWeekStart] = useState(() => getWeekStart(TODAY));
  const [insightText, setInsightText] = useState('');

  const weekPosts = useMemo(() => getPostsForWeek(posts, currentWeekStart), [posts, currentWeekStart]);
  const stats = useMemo(() => getWeekStats(weekPosts), [weekPosts]);

  const prevWeekStart = useMemo(
    () => getWeekStart(subDays(parseISO(currentWeekStart), 1)),
    [currentWeekStart]
  );
  const prevWeekPosts = useMemo(() => getPostsForWeek(posts, prevWeekStart), [posts, prevWeekStart]);
  const prevStats = useMemo(() => getWeekStats(prevWeekPosts), [prevWeekPosts]);

  const weekMonth = currentWeekStart.slice(0, 7);
  const currentKPI = useMemo(() => kpis.find((k) => k.month === weekMonth), [kpis, weekMonth]);

  const savedInsight = useMemo(
    () => weeklyInsights.find((i) => i.weekStart === currentWeekStart),
    [weeklyInsights, currentWeekStart]
  );

  useMemo(() => {
    setInsightText(savedInsight?.insights ?? '');
  }, [savedInsight]);

  function goBack() {
    setCurrentWeekStart((prev) => getWeekStart(subDays(parseISO(prev), 1)));
  }

  function goForward() {
    setCurrentWeekStart((prev) => getWeekStart(addDays(parseISO(prev), 7)));
  }

  function saveInsight() {
    updateWeeklyInsight({ weekStart: currentWeekStart, insights: insightText });
  }

  const reachTrend =
    prevStats.postCount > 0 && stats.postCount > 0
      ? (((stats.avgReach - prevStats.avgReach) / prevStats.avgReach) * 100).toFixed(0)
      : null;

  const erTrend =
    prevStats.postCount > 0 && stats.postCount > 0
      ? (((stats.avgER - prevStats.avgER) / prevStats.avgER) * 100).toFixed(0)
      : null;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">週次サマリー</h1>
          <p className="text-sm text-gray-500 mt-0.5">{weekMonth} の週別実績</p>
        </div>
        <div className="flex items-center gap-2 bg-white rounded-xl shadow-sm border border-gray-100 px-4 py-2">
          <button
            onClick={goBack}
            className="p-1 rounded hover:bg-gray-100 text-gray-500 transition"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm font-semibold text-gray-800 w-36 text-center">
            {getWeekRange(currentWeekStart)}
          </span>
          <button
            onClick={goForward}
            className="p-1 rounded hover:bg-gray-100 text-gray-500 transition"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="この週の投稿"
          value={`${stats.postCount}`}
          subtitle={stats.postCount > 0 ? `${weekPosts.length} 件の投稿` : '投稿なし'}
          color="purple"
        />
        <MetricCard
          title="平均リーチ"
          value={stats.postCount > 0 ? formatNumber(stats.avgReach) : '—'}
          trend={reachTrend !== null ? (Number(reachTrend) >= 0 ? `+${reachTrend}% 前週比` : `${reachTrend}% 前週比`) : undefined}
          color="blue"
        />
        <MetricCard
          title="平均 ER%"
          value={stats.postCount > 0 ? formatER(stats.avgER) : '—'}
          trend={erTrend !== null ? (Number(erTrend) >= 0 ? `+${erTrend}% 前週比` : `${erTrend}% 前週比`) : undefined}
          color="pink"
        />
        <MetricCard
          title="総エンゲージメント"
          value={stats.postCount > 0 ? formatNumber(stats.totalLikes + stats.totalComments + stats.totalSaves) : '—'}
          subtitle={
            stats.postCount > 0
              ? `♥ ${formatNumber(stats.totalLikes)} 💬 ${formatNumber(stats.totalComments)} 🔖 ${formatNumber(stats.totalSaves)}`
              : undefined
          }
          color="orange"
        />
      </div>

      {currentKPI && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">月次 KPI との比較（{weekMonth}）</h2>
          <div className="space-y-5">
            <ProgressBar
              label="週平均リーチ vs 月次目標"
              actual={stats.avgReach}
              target={currentKPI.targetReachPerPost}
              unit="K"
              color="auto"
            />
            <ProgressBar
              label="週平均 ER% vs 月次目標"
              actual={stats.avgER}
              target={currentKPI.targetERPerPost}
              unit="%"
              color="auto"
            />
          </div>
          {prevStats.postCount > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-2">前週との比較（{getWeekRange(prevWeekStart)}）</p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">前週リーチ: </span>
                  <span className="font-medium text-gray-700">{formatNumber(prevStats.avgReach)}</span>
                </div>
                <div>
                  <span className="text-gray-500">前週 ER%: </span>
                  <span className="font-medium text-gray-700">{formatER(prevStats.avgER)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">この週の投稿一覧</h2>
        {weekPosts.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">この週に投稿はありません</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['日付', 'タイトル', 'タイプ', 'リーチ', 'ER%', 'ステータス'].map((h) => (
                    <th key={h} className="text-left py-2 pr-4 text-xs font-medium text-gray-500 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {weekPosts.map((post) => {
                  const er = calcER(post);
                  const isPublished = post.status === 'Published';
                  return (
                    <tr key={post.id} className="hover:bg-gray-50/50">
                      <td className="py-2.5 pr-4 text-gray-500 whitespace-nowrap">{post.publishDate}</td>
                      <td className="py-2.5 pr-4 text-gray-900 font-medium max-w-[180px] truncate">{post.title}</td>
                      <td className="py-2.5 pr-4">
                        <Badge type="contentType" value={post.contentType} />
                      </td>
                      <td className="py-2.5 pr-4 text-right text-gray-700 whitespace-nowrap">
                        {isPublished ? formatNumber(post.reach) : '—'}
                      </td>
                      <td className="py-2.5 pr-4 text-right text-gray-700">
                        {isPublished ? formatER(er) : '—'}
                      </td>
                      <td className="py-2.5">
                        <Badge type="status" value={post.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare size={16} className="text-purple-500" />
          <h2 className="text-sm font-semibold text-gray-700">週次インサイト</h2>
        </div>
        <textarea
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
          rows={5}
          placeholder="この週のパフォーマンス、気づき、次週に向けたアクションアイテムを記録しましょう..."
          value={insightText}
          onChange={(e) => setInsightText(e.target.value)}
        />
        <button
          onClick={saveInsight}
          className="mt-3 px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition"
        >
          保存する
        </button>
      </div>
    </div>
  );
}
