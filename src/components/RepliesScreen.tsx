import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { QuickReply, ReplyCategory, VillaPhoto, VillaProfile } from '../types';
import { getCategoryLabel, renderTemplate } from '../lib/matcher';
import { PhotoFrame } from './PhotoFrame';

interface RepliesScreenProps {
  villa: VillaProfile;
  replies: QuickReply[];
  photos: VillaPhoto[];
  onSaveReply: (reply: QuickReply) => void;
  onDeleteReply: (id: string) => void;
  onToggleReplyAuto: (id: string) => void;
}

const CATEGORIES: Array<{ id: 'all' | ReplyCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'check-in', label: 'Check-in' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'house', label: 'House Info' },
  { id: 'local', label: 'Local Tips' },
  { id: 'checkout', label: 'Checkout' },
];

const QUICK_TOKENS = [
  '{{guest_name}}',
  '{{check_in}}',
  '{{check_out}}',
  '{{wifi_name}}',
  '{{wifi_password}}',
  '{{gate_code}}',
  '{{breakfast_hours}}',
  '{{address}}',
];

export function RepliesScreen({
  villa,
  replies,
  photos,
  onSaveReply,
  onDeleteReply,
  onToggleReplyAuto,
}: RepliesScreenProps) {
  const [filter, setFilter] = useState<'all' | ReplyCategory>('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<QuickReply | null>(null);
  const [keywordInput, setKeywordInput] = useState('');

  const filteredReplies = useMemo(() => {
    const q = search.toLowerCase().trim();
    return replies.filter((r) => {
      if (filter !== 'all' && r.category !== filter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.body.toLowerCase().includes(q) ||
        r.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [replies, filter, search]);

  function openNewReply() {
    const blank: QuickReply = {
      id: `reply-${Date.now()}`,
      title: '',
      category: filter === 'all' ? 'local' : filter,
      keywords: [],
      body: '',
      autoReply: true,
      usedCount: 0,
    };
    setKeywordInput('');
    setEditing(blank);
  }

  function openEditReply(reply: QuickReply) {
    setKeywordInput(reply.keywords.join(', '));
    setEditing({ ...reply });
  }

  function handleSaveEditing(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim() || !editing.body.trim()) return;
    const parsedKeywords = keywordInput
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    onSaveReply({
      ...editing,
      title: editing.title.trim(),
      body: editing.body.trim(),
      keywords: parsedKeywords,
    });
    setEditing(null);
  }

  async function handleCopyReply(reply: QuickReply) {
    const rendered = renderTemplate(reply.body, villa, 'there');
    try {
      await navigator.clipboard.writeText(rendered);
      setCopiedId(reply.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <section className="rounded-3xl border border-[#DCE2DA] bg-white p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#52635A] tabular-nums">
              {replies.length} saved replies
              <span aria-hidden="true" className="mx-2">·</span>
              {replies.filter((r) => r.autoReply).length} set to auto-reply
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-[#16261E] sm:text-3xl">
              Quick replies
            </h1>
            <p className="text-sm text-[#52635A] max-w-xl">
              Edit once and your villa facts fill in automatically every time you tap copy or auto-reply.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewReply}
            className="min-h-[48px] px-5 rounded-2xl bg-[#1D6F4E] text-white text-sm font-semibold hover:bg-[#15553B] transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Reply</span>
          </button>
        </div>

        {/* Search + Filter Bar */}
        <div className="mt-5 flex flex-col gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6A7B71]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search replies or keywords (e.g. wifi, hoppers, bags)…"
              className="min-h-[48px] w-full rounded-2xl border border-[#DCE2DA] bg-[#F6F7F4] pl-11 pr-4 text-sm text-[#16261E] placeholder:text-[#74847B] focus:border-[#1D6F4E] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = filter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  className={`min-h-[42px] px-4 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#16261E] text-white'
                      : 'bg-[#F6F7F4] text-[#45564D] hover:bg-[#E8F2ED] hover:text-[#1D6F4E]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Reply Cards Grid */}
      {filteredReplies.length === 0 ? (
        <div className="rounded-3xl border border-[#DCE2DA] bg-white px-6 py-12 text-center">
          <Search className="h-8 w-8 text-[#8B9A91] mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-[#16261E]">No replies match that search</h2>
          <p className="mt-1 text-sm text-[#52635A] max-w-sm mx-auto">
            Try clearing your filter, or create a brand-new reply so your guests get an instant answer next time.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setFilter('all');
              }}
              className="min-h-[46px] px-5 rounded-2xl bg-[#F6F7F4] text-sm font-semibold text-[#16261E] hover:bg-[#E8F2ED] cursor-pointer"
            >
              Show All Replies
            </button>
            <button
              type="button"
              onClick={openNewReply}
              className="min-h-[46px] px-5 rounded-2xl bg-[#1D6F4E] text-sm font-semibold text-white hover:bg-[#15553B] cursor-pointer"
            >
              Add Reply
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReplies.map((reply) => {
            const photo = reply.photoId ? photos.find((p) => p.id === reply.photoId) : undefined;
            const preview = renderTemplate(reply.body, villa, 'Maya');
            return (
              <article
                key={reply.id}
                className="rounded-3xl border border-[#DCE2DA] bg-white p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#52635A] tabular-nums">
                        {getCategoryLabel(reply.category)}
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        Used {reply.usedCount} times
                      </p>
                      <h2 className="mt-1 text-lg font-semibold text-[#16261E]">
                        {reply.title}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleReplyAuto(reply.id)}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold shrink-0 whitespace-nowrap transition-colors cursor-pointer ${
                        reply.autoReply
                          ? 'bg-[#E8F2ED] text-[#1D6F4E]'
                          : 'bg-[#F1F3F0] text-[#52635A]'
                      }`}
                      aria-pressed={reply.autoReply}
                    >
                      {reply.autoReply ? 'Auto On' : 'Manual'}
                    </button>
                  </div>

                  {photo && (
                    <div className="flex items-center gap-3 rounded-2xl bg-[#F6F7F4] p-2">
                      <PhotoFrame
                        src={photo.url}
                        alt={photo.title}
                        className="h-14 w-20 rounded-xl shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#16261E] truncate">
                          Photo attached: {photo.title}
                        </p>
                        <p className="text-xs text-[#52635A] truncate">{photo.caption}</p>
                      </div>
                    </div>
                  )}

                  <p className="text-sm text-[#314239] leading-relaxed whitespace-pre-line line-clamp-4">
                    {preview.replace(/\*/g, '')}
                  </p>

                  {reply.keywords.length > 0 && (
                    <p className="text-xs text-[#64756B] truncate">
                      Triggers: {reply.keywords.slice(0, 5).join(', ')}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-[#EEF1EC]">
                  <button
                    type="button"
                    onClick={() => handleCopyReply(reply)}
                    className="min-h-[44px] flex-1 px-4 rounded-xl bg-[#F6F7F4] text-sm font-semibold text-[#16261E] hover:bg-[#E8F2ED] hover:text-[#1D6F4E] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {copiedId === reply.id ? (
                      <>
                        <Check className="h-4 w-4 text-[#1D6F4E]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Copy Text</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditReply(reply)}
                    className="min-h-[44px] px-4 rounded-xl bg-white border border-[#DCE2DA] text-sm font-medium text-[#16261E] hover:border-[#1D6F4E] hover:text-[#1D6F4E] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="h-4 w-4" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReply(reply.id)}
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#DCE2DA] text-[#6E5450] hover:border-[#C04A3D] hover:text-[#C04A3D] transition-colors flex items-center justify-center cursor-pointer"
                    aria-label={`Delete ${reply.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Slide-up Sheet (mobile) / Modal (desktop) for Editing */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#16261E]/45 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Edit quick reply"
        >
          <form
            onSubmit={handleSaveEditing}
            className="w-full sm:max-w-xl max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 space-y-4 shadow-xl"
          >
            <div className="mx-auto mb-1 h-1.5 w-10 rounded-full bg-[#DCE2DA] sm:hidden" />
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-[#16261E]">
                {replies.some((r) => r.id === editing.id) ? 'Edit reply' : 'New quick reply'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#52635A] hover:bg-[#F6F7F4] cursor-pointer"
                aria-label="Close editor"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#52635A] mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="e.g. Late Arrival Gate Code"
                  className="min-h-[46px] w-full rounded-xl border border-[#DCE2DA] bg-[#F6F7F4] px-3.5 text-sm text-[#16261E] focus:border-[#1D6F4E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#52635A] mb-1.5">
                  Category
                </label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value as ReplyCategory })
                  }
                  className="min-h-[46px] w-full rounded-xl border border-[#DCE2DA] bg-[#F6F7F4] px-3.5 text-sm text-[#16261E] focus:border-[#1D6F4E] focus:bg-white focus:outline-none"
                >
                  <option value="check-in">Check-in</option>
                  <option value="wifi">Wi-Fi</option>
                  <option value="house">House Info</option>
                  <option value="local">Local Tips</option>
                  <option value="checkout">Checkout</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#52635A] mb-1.5">
                Keywords that trigger this reply (comma separated)
              </label>
              <input
                type="text"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                placeholder="wifi, password, internet, signal"
                className="min-h-[46px] w-full rounded-xl border border-[#DCE2DA] bg-[#F6F7F4] px-3.5 text-sm text-[#16261E] focus:border-[#1D6F4E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-[#52635A]">
                  WhatsApp message
                </label>
                <span className="text-[11px] text-[#6A7B71]">Tap a chip to insert villa fact</span>
              </div>
              <textarea
                required
                rows={5}
                value={editing.body}
                onChange={(e) => setEditing({ ...editing, body: e.target.value })}
                placeholder="Write a warm, clear message…"
                className="w-full rounded-xl border border-[#DCE2DA] bg-[#F6F7F4] p-3.5 text-sm leading-relaxed text-[#16261E] focus:border-[#1D6F4E] focus:bg-white focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_TOKENS.map((token) => (
                  <button
                    key={token}
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        body: editing.body ? `${editing.body} ${token}` : token,
                      })
                    }
                    className="min-h-[34px] px-2.5 rounded-lg bg-[#EEF1EC] font-mono text-[11px] text-[#2A3B32] hover:bg-[#E8F2ED] hover:text-[#1D6F4E] transition-colors cursor-pointer"
                  >
                    {token}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
              <div>
                <label className="block text-xs font-medium text-[#52635A] mb-1.5">
                  Attach arrival photo (optional)
                </label>
                <select
                  value={editing.photoId ?? ''}
                  onChange={(e) =>
                    setEditing({ ...editing, photoId: e.target.value || undefined })
                  }
                  className="min-h-[46px] w-full rounded-xl border border-[#DCE2DA] bg-[#F6F7F4] px-3.5 text-sm text-[#16261E] focus:border-[#1D6F4E] focus:bg-white focus:outline-none"
                >
                  <option value="">No photo attached</option>
                  {photos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setEditing({ ...editing, autoReply: !editing.autoReply })}
                className={`min-h-[46px] px-4 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  editing.autoReply
                    ? 'bg-[#E8F2ED] text-[#1D6F4E]'
                    : 'bg-[#F1F3F0] text-[#52635A]'
                }`}
              >
                Auto-reply: {editing.autoReply ? 'On' : 'Manual only'}
              </button>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="min-h-[48px] flex-1 rounded-2xl bg-[#F6F7F4] text-sm font-semibold text-[#16261E] hover:bg-[#E7ECE5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[48px] flex-[2] rounded-2xl bg-[#1D6F4E] text-sm font-semibold text-white hover:bg-[#15553B] cursor-pointer"
              >
                Save Reply
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
