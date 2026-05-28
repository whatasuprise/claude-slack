'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Post, ContentType, Platform, PostStatus } from '@/lib/types';
import { calcER, formatER } from '@/lib/utils';
import clsx from 'clsx';

interface PostModalProps {
  post?: Post;
  onClose: () => void;
  onSave: (post: Post) => void;
}

const contentTypes: ContentType[] = ['Image', 'Video', 'Carousel', 'Reel', 'Stories', 'Poll', 'Text', 'Live Stream'];
const platforms: Platform[] = ['Instagram', 'Twitter', 'YouTube', 'Facebook', 'TikTok'];
const statuses: PostStatus[] = ['Planning', 'In Production', 'Under Review', 'Published', 'Cancelled'];

function emptyPost(): Omit<Post, 'id'> {
  return {
    title: '',
    description: '',
    contentType: 'Image',
    platform: ['Instagram'],
    status: 'Planning',
    publishDate: new Date().toISOString().slice(0, 10),
    followers: 49000,
    reach: 0,
    impressions: 0,
    likes: 0,
    comments: 0,
    saves: 0,
    shares: 0,
    materialLink: '',
    notes: '',
  };
}

const inputClass =
  'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition';
const labelClass = 'block text-xs font-medium text-gray-600 mb-1';

export default function PostModal({ post, onClose, onSave }: PostModalProps) {
  const [form, setForm] = useState<Omit<Post, 'id'>>(post ? { ...post } : emptyPost());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const liveER = calcER({
    ...form,
    id: '',
  } as Post);

  function handleChange(field: keyof Omit<Post, 'id'>, value: unknown) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleNumberChange(field: keyof Omit<Post, 'id'>, raw: string) {
    const n = parseInt(raw.replace(/,/g, ''), 10);
    handleChange(field, isNaN(n) ? 0 : n);
  }

  function togglePlatform(p: Platform) {
    setForm((prev) => {
      const cur = prev.platform;
      if (cur.includes(p)) {
        return { ...prev, platform: cur.filter((x) => x !== p) };
      }
      return { ...prev, platform: [...cur, p] };
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const saved: Post = {
      ...form,
      id: post?.id ?? `post-${Date.now()}`,
    };
    onSave(saved);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <div className="w-full max-w-lg bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <h2 className="text-base font-semibold text-gray-900">
            {post ? '投稿を編集' : '新しい投稿を追加'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 px-6 py-5 space-y-4">
          <div>
            <label className={labelClass}>タイトル *</label>
            <input
              required
              className={inputClass}
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="投稿タイトル"
            />
          </div>

          <div>
            <label className={labelClass}>説明</label>
            <textarea
              className={clsx(inputClass, 'resize-none')}
              rows={2}
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="投稿の説明"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>コンテンツタイプ</label>
              <select
                className={inputClass}
                value={form.contentType}
                onChange={(e) => handleChange('contentType', e.target.value as ContentType)}
              >
                {contentTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>ステータス</label>
              <select
                className={inputClass}
                value={form.status}
                onChange={(e) => handleChange('status', e.target.value as PostStatus)}
              >
                {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>プラットフォーム</label>
            <div className="flex flex-wrap gap-2">
              {platforms.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlatform(p)}
                  className={clsx(
                    'px-3 py-1.5 rounded-full text-xs font-medium border transition',
                    form.platform.includes(p)
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-purple-400'
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>公開日</label>
            <input
              type="date"
              className={inputClass}
              value={form.publishDate}
              onChange={(e) => handleChange('publishDate', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>素材リンク</label>
            <input
              className={inputClass}
              value={form.materialLink ?? ''}
              onChange={(e) => handleChange('materialLink', e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">メトリクス</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>フォロワー数</label>
                <input
                  className={inputClass}
                  type="number"
                  min={0}
                  value={form.followers}
                  onChange={(e) => handleNumberChange('followers', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>リーチ</label>
                <input
                  className={inputClass}
                  type="number"
                  min={0}
                  value={form.reach}
                  onChange={(e) => handleNumberChange('reach', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>インプレッション</label>
                <input
                  className={inputClass}
                  type="number"
                  min={0}
                  value={form.impressions}
                  onChange={(e) => handleNumberChange('impressions', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>いいね</label>
                <input
                  className={inputClass}
                  type="number"
                  min={0}
                  value={form.likes}
                  onChange={(e) => handleNumberChange('likes', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>コメント</label>
                <input
                  className={inputClass}
                  type="number"
                  min={0}
                  value={form.comments}
                  onChange={(e) => handleNumberChange('comments', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>保存</label>
                <input
                  className={inputClass}
                  type="number"
                  min={0}
                  value={form.saves}
                  onChange={(e) => handleNumberChange('saves', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>シェア</label>
                <input
                  className={inputClass}
                  type="number"
                  min={0}
                  value={form.shares}
                  onChange={(e) => handleNumberChange('shares', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>算出 ER%</label>
                <div className="flex items-center h-[38px] px-3 bg-purple-50 border border-purple-100 rounded-lg">
                  <span className="text-sm font-semibold text-purple-700">{formatER(liveER)}</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className={labelClass}>メモ</label>
            <textarea
              className={clsx(inputClass, 'resize-none')}
              rows={2}
              value={form.notes ?? ''}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder="任意のメモ"
            />
          </div>

          <div className="flex gap-3 pt-2 pb-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-lg text-sm font-medium hover:opacity-90 transition disabled:opacity-60"
            >
              {post ? '更新する' : '追加する'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
