'use client';

import { useMemo } from 'react';
import { format } from 'date-fns';
import { Users, BarChart2, TrendingUp, FileText } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import MetricCard from '@/components/MetricCard';
import ProgressBar from '@/components/ProgressBar';
import Badge from '@/components/Badge';
import { getPostsForMonth, getMonthStats, formatNumber, formatER, calcER } from '@/lib/utils';

const CURRENT_MONTH = '2026-05';

export default function DashboardPage() {
  const { posts, kpis } = useAppContext();

  const monthPosts = useMemo(() => getPostsForMonth(posts, CURRENT_MONTH), [posts]);
  const stats = useMemo(() => getMonthStats(monthPosts), [monthPosts]);
  const currentKPI = useMemo(() => kpis.find((k) => k.month === CURRENT_MONTH), [kpis]);

  const recentPublished = useMemo(
    () =>
      posts
        .filter((p) => p.status === 'Published')
        .sort((a, b) => b.publishDate.localeCompare(a.publishDate))
        .slice(0, 5),
    [posts]
  );

  const latestFollowers = useMemo(() => {
    const published = posts.filter((p) => p.status === 'Published' && p.followers > 0);
    if (!published.length) return 49000;
    return published.sort((a, b) => b.publishDate.localeCompare(a.publishDate))[0].followers;
  }, [posts]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">SNS ダッシュボード</h1>
        <p className="text-sm text-gray-500 mt-1">{format(new Date('2026-05-28'), 'yyyy年M月d日（E）')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="今月の投稿数"
          value={`${stats.postCount}`}
          subtitle={`全 ${monthPosts.length} 件中公開済み`}
          icon={FileText}
          color="purple"
        />
        <MetricCard
          title="平均リーチ"
          value={stats.postCount > 0 ? formatNumber(stats.avgReach) : '—'}
          subtitle={currentKPI ? `目標: ${formatNumber(currentKPI.targetReachPerPost)}` : undefined}
          icon={BarChart2}
          color="blue"
        />
        <MetricCard
          title="平均 ER%"
          value={stats.postCount > 0 ? formatER(stats.avgER) : '—'}
          subtitle={currentKPI ? `目標: ${formatER(currentKPI.targetERPerPost)}` : undefined}
          icon={TrendingUp}
          color="pink"
        />
        <MetricCard
          title="現在のフォロワー"
          value={formatNumber(latestFollowers)}
          subtitle="最新公開投稿より"
          icon={Users}
          color="green"
        />
      </div>

      {currentKPI && stats.postCount > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">今月の KPI 進捗（{CURRENT_MONTH}）</h2>
          <div className="space-y-5">
            <ProgressBar
              label="平均リーチ / 投稿"
              actual={stats.avgReach}
              target={currentKPI.targetReachPerPost}
              unit="K"
              color="auto"
            />
            <ProgressBar
              label="平均 ER% / 投稿"
              actual={stats.avgER}
              target={currentKPI.targetERPerPost}
              unit="%"
              color="auto"
            />
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">最近の投稿（公開済み）</h2>
        {recentPublished.length === 0 ? (
          <p className="text-sm text-gray-400 py-6 text-center">公開済みの投稿はまだありません</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2 pr-4 text-xs font-medium text-gray-500 whitespace-nowrap">日付</th>
                  <th className="text-left py-2 pr-4 text-xs font-medium text-gray-500">タイトル</th>
                  <th className="text-left py-2 pr-4 text-xs font-medium text-gray-500 whitespace-nowrap">タイプ</th>
                  <th className="text-right py-2 pr-4 text-xs font-medium text-gray-500 whitespace-nowrap">リーチ</th>
                  <th className="text-right py-2 pr-4 text-xs font-medium text-gray-500">ER%</th>
                  <th className="text-left py-2 text-xs font-medium text-gray-500">ステータス</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentPublished.map((post) => (
                  <tr key={post.id} className="hover:bg-gray-50/50">
                    <td className="py-2.5 pr-4 text-gray-500 whitespace-nowrap">{post.publishDate}</td>
                    <td className="py-2.5 pr-4 text-gray-900 font-medium max-w-[180px] truncate">{post.title}</td>
                    <td className="py-2.5 pr-4">
                      <Badge type="contentType" value={post.contentType} />
                    </td>
                    <td className="py-2.5 pr-4 text-right text-gray-700 whitespace-nowrap">
                      {formatNumber(post.reach)}
                    </td>
                    <td className="py-2.5 pr-4 text-right text-gray-700">{formatER(calcER(post))}</td>
                    <td className="py-2.5">
                      <Badge type="status" value={post.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
