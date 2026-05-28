'use client';

import { useState, useMemo } from 'react';
import { Pencil, Plus, X, Check, AlertCircle } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import ProgressBar from '@/components/ProgressBar';
import Badge from '@/components/Badge';
import { MonthlyKPI } from '@/lib/types';
import {
  getPostsForMonth,
  getMonthStats,
  formatNumber,
  formatER,
  calcER,
  getKPIStatus,
} from '@/lib/utils';
import clsx from 'clsx';

const CURRENT_MONTH = '2026-05';

const MONTH_LABELS: Record<string, string> = {
  '2026-05': '5月（現在）',
  '2026-06': '6月',
  '2026-07': '7月',
  '2026-08': '8月',
  '2026-09': '9月 ★',
};

const statusColorClass = {
  green: 'bg-green-100 text-green-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  red: 'bg-red-100 text-red-600',
  none: 'bg-gray-100 text-gray-500',
};

interface EditingKPI {
  id: string;
  month: string;
  targetReachPerPost: string;
  targetERPerPost: string;
  targetPostCount: string;
  notes: string;
}

function kpiToEditing(kpi: MonthlyKPI): EditingKPI {
  return {
    id: kpi.id,
    month: kpi.month,
    targetReachPerPost: String(kpi.targetReachPerPost),
    targetERPerPost: String(kpi.targetERPerPost),
    targetPostCount: String(kpi.targetPostCount),
    notes: kpi.notes ?? '',
  };
}

function editingToKPI(e: EditingKPI): MonthlyKPI {
  return {
    id: e.id,
    month: e.month,
    targetReachPerPost: parseFloat(e.targetReachPerPost) || 0,
    targetERPerPost: parseFloat(e.targetERPerPost) || 0,
    targetPostCount: parseInt(e.targetPostCount, 10) || 0,
    notes: e.notes || undefined,
  };
}

const inputClass =
  'border border-gray-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 w-full';

export default function KPIPage() {
  const { posts, kpis, updateKPI, addKPI } = useAppContext();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditingKPI | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newKPI, setNewKPI] = useState<EditingKPI>({
    id: '',
    month: '2026-10',
    targetReachPerPost: '60000',
    targetERPerPost: '0.55',
    targetPostCount: '12',
    notes: '',
  });

  const sortedKPIs = useMemo(
    () => [...kpis].sort((a, b) => a.month.localeCompare(b.month)),
    [kpis]
  );

  const currentKPI = useMemo(() => kpis.find((k) => k.month === CURRENT_MONTH), [kpis]);

  const currentMonthPosts = useMemo(() => getPostsForMonth(posts, CURRENT_MONTH), [posts]);
  const currentStats = useMemo(() => getMonthStats(currentMonthPosts), [currentMonthPosts]);

  const last3Published = useMemo(
    () =>
      currentMonthPosts
        .filter((p) => p.status === 'Published')
        .sort((a, b) => b.publishDate.localeCompare(a.publishDate))
        .slice(0, 3),
    [currentMonthPosts]
  );

  function startEdit(kpi: MonthlyKPI) {
    setEditingId(kpi.id);
    setEditForm(kpiToEditing(kpi));
  }

  function cancelEdit() {
    setEditingId(null);
    setEditForm(null);
  }

  function saveEdit() {
    if (!editForm) return;
    updateKPI(editingToKPI(editForm));
    setEditingId(null);
    setEditForm(null);
  }

  function handleAddKPI() {
    const kpi = editingToKPI({
      ...newKPI,
      id: `kpi-${newKPI.month}`,
    });
    addKPI(kpi);
    setShowAddForm(false);
    setNewKPI({ id: '', month: '2026-10', targetReachPerPost: '60000', targetERPerPost: '0.55', targetPostCount: '12', notes: '' });
  }

  const roadmapMonths = sortedKPIs.filter((k) =>
    ['2026-05', '2026-06', '2026-07', '2026-08', '2026-09'].includes(k.month)
  );
  const futureKPIs = sortedKPIs.filter((k) => k.month > '2026-09');

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">KPI トラッキング</h1>
        <p className="text-sm text-gray-500 mt-0.5">目標達成に向けたロードマップ</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">成長ロードマップ（2026年5月〜9月）</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 w-40">メトリクス</th>
                {roadmapMonths.map((kpi) => (
                  <th key={kpi.month} className="text-center px-4 py-3 text-xs font-medium text-gray-500 whitespace-nowrap">
                    {MONTH_LABELS[kpi.month] ?? kpi.month}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-50">
                <td className="px-4 py-3.5 font-medium text-gray-700 text-xs">リーチ / 投稿</td>
                {roadmapMonths.map((kpi) => {
                  const isCurrent = kpi.month === CURRENT_MONTH;
                  const actual = isCurrent ? currentStats.avgReach : null;
                  const status = actual !== null ? getKPIStatus(actual, kpi.targetReachPerPost) : 'none';
                  return (
                    <td key={kpi.month} className={clsx('px-4 py-3.5 text-center', isCurrent && 'bg-purple-50/50')}>
                      {isCurrent && actual !== null ? (
                        <div className="space-y-1">
                          <div className="font-bold text-gray-900">{formatNumber(actual)}</div>
                          <div className="text-xs text-gray-500">目標: {formatNumber(kpi.targetReachPerPost)}</div>
                          <span className={clsx('inline-block px-2 py-0.5 rounded-full text-xs font-medium', statusColorClass[status])}>
                            {status === 'green' ? '達成中' : status === 'yellow' ? '進行中' : status === 'red' ? '要注意' : '—'}
                          </span>
                        </div>
                      ) : (
                        <div>
                          <span className="font-semibold text-gray-700">{formatNumber(kpi.targetReachPerPost)}</span>
                          {kpi.month > CURRENT_MONTH && (
                            <div className="text-xs text-gray-400 mt-0.5">目標</div>
                          )}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr className="border-b border-gray-50">
                <td className="px-4 py-3.5 font-medium text-gray-700 text-xs">ER（フォロワー比）</td>
                {roadmapMonths.map((kpi) => {
                  const isCurrent = kpi.month === CURRENT_MONTH;
                  const actual = isCurrent ? currentStats.avgER : null;
                  const status = actual !== null ? getKPIStatus(actual, kpi.targetERPerPost) : 'none';
                  return (
                    <td key={kpi.month} className={clsx('px-4 py-3.5 text-center', isCurrent && 'bg-purple-50/50')}>
                      {isCurrent && actual !== null ? (
                        <div className="space-y-1">
                          <div className="font-bold text-gray-900">{formatER(actual)}</div>
                          <div className="text-xs text-gray-500">目標: {formatER(kpi.targetERPerPost)}</div>
                          <span className={clsx('inline-block px-2 py-0.5 rounded-full text-xs font-medium', statusColorClass[status])}>
                            {status === 'green' ? '達成中' : status === 'yellow' ? '進行中' : status === 'red' ? '要注意' : '—'}
                          </span>
                        </div>
                      ) : (
                        <div>
                          <span className="font-semibold text-gray-700">{formatER(kpi.targetERPerPost)}</span>
                          {kpi.month > CURRENT_MONTH && (
                            <div className="text-xs text-gray-400 mt-0.5">目標</div>
                          )}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="px-4 py-3.5 font-medium text-gray-700 text-xs">目標投稿数</td>
                {roadmapMonths.map((kpi) => {
                  const isCurrent = kpi.month === CURRENT_MONTH;
                  const actual = isCurrent ? currentStats.postCount : null;
                  return (
                    <td key={kpi.month} className={clsx('px-4 py-3.5 text-center text-gray-600', isCurrent && 'bg-purple-50/50')}>
                      {isCurrent && actual !== null ? (
                        <div>
                          <span className="font-bold text-gray-900">{actual}</span>
                          <span className="text-gray-400"> / {kpi.targetPostCount}</span>
                        </div>
                      ) : (
                        <span className="font-semibold text-gray-700">{kpi.targetPostCount} 件</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {currentKPI && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">今月の詳細（{CURRENT_MONTH}）</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <ProgressBar
              label="平均リーチ vs 目標"
              actual={currentStats.avgReach}
              target={currentKPI.targetReachPerPost}
              unit="K"
              color="auto"
            />
            <ProgressBar
              label="平均 ER% vs 目標"
              actual={currentStats.avgER}
              target={currentKPI.targetERPerPost}
              unit="%"
              color="auto"
            />
          </div>

          {last3Published.length > 0 && (
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">最近の公開投稿</p>
              <div className="space-y-2">
                {last3Published.map((post) => {
                  const er = calcER(post);
                  const reachStatus = getKPIStatus(post.reach, currentKPI.targetReachPerPost);
                  const erStatus = getKPIStatus(er, currentKPI.targetERPerPost);
                  const isBelowTarget = reachStatus === 'red' || erStatus === 'red';
                  return (
                    <div
                      key={post.id}
                      className={clsx(
                        'flex items-center justify-between p-3 rounded-lg border',
                        isBelowTarget ? 'border-red-100 bg-red-50/50' : 'border-gray-100 bg-gray-50/50'
                      )}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {isBelowTarget && <AlertCircle size={14} className="text-red-500 flex-shrink-0" />}
                          <span className="text-sm font-medium text-gray-800 truncate">{post.title}</span>
                        </div>
                        <span className="text-xs text-gray-400">{post.publishDate}</span>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                        <div className="text-right">
                          <div className="text-xs text-gray-500">リーチ</div>
                          <div className={clsx('text-sm font-semibold', statusColorClass[reachStatus].split(' ')[1])}>
                            {formatNumber(post.reach)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-500">ER%</div>
                          <div className={clsx('text-sm font-semibold', statusColorClass[erStatus].split(' ')[1])}>
                            {formatER(er)}
                          </div>
                        </div>
                        {isBelowTarget && (
                          <Badge type="status" value="要注意" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700">KPI 目標の編集</h2>
        </div>

        <div className="space-y-3">
          {sortedKPIs.map((kpi) => {
            const isEditing = editingId === kpi.id;
            const label = MONTH_LABELS[kpi.month] ?? kpi.month;
            return (
              <div
                key={kpi.id}
                className="border border-gray-100 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-800">{label}</span>
                  {!isEditing ? (
                    <button
                      onClick={() => startEdit(kpi)}
                      className="p-1.5 rounded hover:bg-purple-50 text-gray-400 hover:text-purple-600 transition"
                    >
                      <Pencil size={14} />
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={saveEdit}
                        className="p-1.5 rounded bg-green-100 text-green-700 hover:bg-green-200 transition"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="p-1.5 rounded bg-gray-100 text-gray-500 hover:bg-gray-200 transition"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {!isEditing ? (
                  <div className="grid grid-cols-3 gap-3 text-xs text-gray-600">
                    <div>
                      <span className="text-gray-400">リーチ目標: </span>
                      <span className="font-medium">{formatNumber(kpi.targetReachPerPost)}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">ER目標: </span>
                      <span className="font-medium">{formatER(kpi.targetERPerPost)}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">投稿数: </span>
                      <span className="font-medium">{kpi.targetPostCount} 件</span>
                    </div>
                    {kpi.notes && (
                      <div className="col-span-3 text-gray-400 italic">{kpi.notes}</div>
                    )}
                  </div>
                ) : (
                  editForm && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">リーチ目標</label>
                        <input
                          className={inputClass}
                          type="number"
                          value={editForm.targetReachPerPost}
                          onChange={(e) => setEditForm({ ...editForm, targetReachPerPost: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">ER目標 (%)</label>
                        <input
                          className={inputClass}
                          type="number"
                          step="0.01"
                          value={editForm.targetERPerPost}
                          onChange={(e) => setEditForm({ ...editForm, targetERPerPost: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">投稿数</label>
                        <input
                          className={inputClass}
                          type="number"
                          value={editForm.targetPostCount}
                          onChange={(e) => setEditForm({ ...editForm, targetPostCount: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">メモ</label>
                        <input
                          className={inputClass}
                          value={editForm.notes}
                          onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                        />
                      </div>
                    </div>
                  )
                )}
              </div>
            );
          })}

          {futureKPIs.length > 0 && (
            <div className="space-y-3">
              {futureKPIs.map((kpi) => (
                <div key={kpi.id} className="border border-dashed border-gray-200 rounded-lg p-4 bg-gray-50/50">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">{kpi.month}</span>
                    <span className="text-xs text-gray-400">
                      リーチ: {formatNumber(kpi.targetReachPerPost)} / ER: {formatER(kpi.targetERPerPost)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100">
          {!showAddForm ? (
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700 font-medium"
            >
              <Plus size={16} />
              新しい月の目標を追加
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-xs font-medium text-gray-600">新しい月の KPI 目標</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">月 (YYYY-MM)</label>
                  <input
                    className={inputClass}
                    value={newKPI.month}
                    onChange={(e) => setNewKPI({ ...newKPI, month: e.target.value })}
                    placeholder="2026-10"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">リーチ目標</label>
                  <input
                    className={inputClass}
                    type="number"
                    value={newKPI.targetReachPerPost}
                    onChange={(e) => setNewKPI({ ...newKPI, targetReachPerPost: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">ER目標 (%)</label>
                  <input
                    className={inputClass}
                    type="number"
                    step="0.01"
                    value={newKPI.targetERPerPost}
                    onChange={(e) => setNewKPI({ ...newKPI, targetERPerPost: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">投稿数</label>
                  <input
                    className={inputClass}
                    type="number"
                    value={newKPI.targetPostCount}
                    onChange={(e) => setNewKPI({ ...newKPI, targetPostCount: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleAddKPI}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition"
                >
                  追加
                </button>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition"
                >
                  キャンセル
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
