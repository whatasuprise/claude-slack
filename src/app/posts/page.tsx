'use client';

import { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import PostModal from '@/components/PostModal';
import Badge from '@/components/Badge';
import { Post, ContentType, Platform, PostStatus } from '@/lib/types';
import { calcER, formatER, formatNumber, getPostsForMonth } from '@/lib/utils';
import clsx from 'clsx';

const CURRENT_MONTH = '2026-05';

const allStatuses: PostStatus[] = ['Planning', 'In Production', 'Under Review', 'Published', 'Cancelled'];
const allContentTypes: ContentType[] = ['Image', 'Video', 'Carousel', 'Reel', 'Stories', 'Poll', 'Text', 'Live Stream'];
const allPlatforms: Platform[] = ['Instagram', 'Twitter', 'YouTube', 'Facebook', 'TikTok'];

function ERCell({ er, target }: { er: number; target: number }) {
  const ratio = target > 0 && er > 0 ? er / target : null;
  const bg =
    ratio === null
      ? 'bg-transparent'
      : ratio >= 0.9
      ? 'bg-green-50 text-green-700'
      : ratio >= 0.7
      ? 'bg-yellow-50 text-yellow-700'
      : 'bg-red-50 text-red-600';
  return (
    <span className={clsx('px-2 py-0.5 rounded text-xs font-medium', bg)}>
      {er > 0 ? formatER(er) : '—'}
    </span>
  );
}

export default function PostsPage() {
  const { posts, kpis, addPost, updatePost, deletePost } = useAppContext();
  const [modalPost, setModalPost] = useState<Post | undefined>(undefined);
  const [showModal, setShowModal] = useState(false);

  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterPlatform, setFilterPlatform] = useState('');
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');

  const currentKPI = useMemo(() => kpis.find((k) => k.month === CURRENT_MONTH), [kpis]);

  const filtered = useMemo(() => {
    return posts
      .filter((p) => {
        if (filterStatus && p.status !== filterStatus) return false;
        if (filterType && p.contentType !== filterType) return false;
        if (filterPlatform && !p.platform.includes(filterPlatform as Platform)) return false;
        if (filterFrom && p.publishDate < filterFrom) return false;
        if (filterTo && p.publishDate > filterTo) return false;
        return true;
      })
      .sort((a, b) => b.publishDate.localeCompare(a.publishDate));
  }, [posts, filterStatus, filterType, filterPlatform, filterFrom, filterTo]);

  function openAdd() {
    setModalPost(undefined);
    setShowModal(true);
  }

  function openEdit(post: Post) {
    setModalPost(post);
    setShowModal(true);
  }

  function handleSave(post: Post) {
    if (modalPost) {
      updatePost(post);
    } else {
      addPost(post);
    }
  }

  function handleDelete(id: string) {
    if (confirm('この投稿を削除しますか？')) {
      deletePost(id);
    }
  }

  const selectClass =
    'border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white';

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">投稿管理</h1>
          <p className="text-sm text-gray-500 mt-0.5">全 {posts.length} 件</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-lg text-sm font-medium hover:opacity-90 transition"
        >
          <Plus size={16} />
          投稿を追加
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <select className={selectClass} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">全ステータス</option>
            {allStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className={selectClass} value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="">全タイプ</option>
            {allContentTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className={selectClass} value={filterPlatform} onChange={(e) => setFilterPlatform(e.target.value)}>
            <option value="">全プラットフォーム</option>
            {allPlatforms.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <div className="flex items-center gap-2">
            <input
              type="date"
              className={selectClass}
              value={filterFrom}
              onChange={(e) => setFilterFrom(e.target.value)}
            />
            <span className="text-gray-400 text-sm">〜</span>
            <input
              type="date"
              className={selectClass}
              value={filterTo}
              onChange={(e) => setFilterTo(e.target.value)}
            />
          </div>
          {(filterStatus || filterType || filterPlatform || filterFrom || filterTo) && (
            <button
              className="text-xs text-purple-600 hover:underline"
              onClick={() => { setFilterStatus(''); setFilterType(''); setFilterPlatform(''); setFilterFrom(''); setFilterTo(''); }}
            >
              クリア
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-gray-400 text-sm">投稿が見つかりません</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['日付', 'タイトル', 'タイプ', 'プラットフォーム', 'ステータス', 'フォロワー', 'リーチ', 'いいね', 'コメント', '保存', 'シェア', 'ER%', 'アクション'].map((h) => (
                    <th key={h} className="text-left px-3 py-3 text-xs font-medium text-gray-500 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((post) => {
                  const isPublished = post.status === 'Published';
                  const er = calcER(post);
                  const erTarget = currentKPI?.targetERPerPost ?? 0;
                  return (
                    <tr key={post.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-3 py-2.5 text-gray-500 whitespace-nowrap">{post.publishDate}</td>
                      <td className="px-3 py-2.5 text-gray-900 font-medium max-w-[160px]">
                        <span className="truncate block" title={post.title}>{post.title}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge type="contentType" value={post.contentType} />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex flex-wrap gap-1">
                          {post.platform.map((p) => (
                            <Badge key={p} type="platform" value={p} />
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge type="status" value={post.status} />
                      </td>
                      <td className="px-3 py-2.5 text-right text-gray-600 whitespace-nowrap">
                        {formatNumber(post.followers)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-gray-600 whitespace-nowrap">
                        {isPublished ? formatNumber(post.reach) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right text-gray-600 whitespace-nowrap">
                        {isPublished ? formatNumber(post.likes) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right text-gray-600 whitespace-nowrap">
                        {isPublished ? formatNumber(post.comments) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right text-gray-600 whitespace-nowrap">
                        {isPublished ? formatNumber(post.saves) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right text-gray-600 whitespace-nowrap">
                        {isPublished ? formatNumber(post.shares) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        {isPublished ? <ERCell er={er} target={erTarget} /> : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex gap-1">
                          <button
                            onClick={() => openEdit(post)}
                            className="p-1.5 rounded hover:bg-purple-50 text-gray-400 hover:text-purple-600 transition"
                            title="編集"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(post.id)}
                            className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 transition"
                            title="削除"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <PostModal
          post={modalPost}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
