import { useEffect, useState } from 'react';
import {
  Compass,
  Home,
  Image as ImageIcon,
  MessageSquareText,
  Zap,
} from 'lucide-react';
import type {
  GuestThread,
  QuickReply,
  SavedLocalTip,
  TabId,
  VillaPhoto,
  VillaProfile,
} from './types';
import {
  INITIAL_LOCAL_TIPS,
  INITIAL_PHOTOS,
  INITIAL_REPLIES,
  INITIAL_THREADS,
  VILLA_PRESETS,
} from './data/seed';
import { currentClockLabel, matchQuickReply, renderTemplate } from './lib/matcher';
import { InboxScreen } from './components/InboxScreen';
import { RepliesScreen } from './components/RepliesScreen';
import { VillaScreen } from './components/VillaScreen';
import { GuideScreen } from './components/GuideScreen';
import { PhotosScreen } from './components/PhotosScreen';

const STORAGE_KEY = 'ceylonreply_state_v1';

interface PersistedState {
  villa: VillaProfile;
  replies: QuickReply[];
  threads: GuestThread[];
  photos: VillaPhoto[];
  savedTips: SavedLocalTip[];
  autoReplyEnabled: boolean;
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error('empty');
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      villa: parsed.villa?.villaName ? parsed.villa : VILLA_PRESETS[0],
      replies: Array.isArray(parsed.replies) && parsed.replies.length > 0 ? parsed.replies : INITIAL_REPLIES,
      threads: Array.isArray(parsed.threads) ? parsed.threads : INITIAL_THREADS,
      photos: Array.isArray(parsed.photos) && parsed.photos.length > 0 ? parsed.photos : INITIAL_PHOTOS,
      savedTips: Array.isArray(parsed.savedTips) ? parsed.savedTips : INITIAL_LOCAL_TIPS,
      autoReplyEnabled: typeof parsed.autoReplyEnabled === 'boolean' ? parsed.autoReplyEnabled : true,
    };
  } catch {
    return {
      villa: VILLA_PRESETS[0],
      replies: INITIAL_REPLIES,
      threads: INITIAL_THREADS,
      photos: INITIAL_PHOTOS,
      savedTips: INITIAL_LOCAL_TIPS,
      autoReplyEnabled: true,
    };
  }
}

const NAV_ITEMS: Array<{ id: TabId; label: string; shortLabel: string; icon: typeof MessageSquareText }> = [
  { id: 'inbox', label: 'Inbox', shortLabel: 'Inbox', icon: MessageSquareText },
  { id: 'replies', label: 'Replies', shortLabel: 'Replies', icon: Zap },
  { id: 'villa', label: 'Villa', shortLabel: 'Villa', icon: Home },
  { id: 'guide', label: 'Local Guide', shortLabel: 'Guide', icon: Compass },
  { id: 'photos', label: 'Photos', shortLabel: 'Photos', icon: ImageIcon },
];

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [activeTab, setActiveTab] = useState<TabId>('inbox');
  const [villa, setVilla] = useState<VillaProfile>(initial.villa);
  const [replies, setReplies] = useState<QuickReply[]>(initial.replies);
  const [threads, setThreads] = useState<GuestThread[]>(initial.threads);
  const [photos, setPhotos] = useState<VillaPhoto[]>(initial.photos);
  const [savedTips, setSavedTips] = useState<SavedLocalTip[]>(initial.savedTips);
  const [autoReplyEnabled, setAutoReplyEnabled] = useState<boolean>(initial.autoReplyEnabled);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        villa,
        replies,
        threads,
        photos,
        savedTips,
        autoReplyEnabled,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [villa, replies, threads, photos, savedTips, autoReplyEnabled]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }

  function handleSendReply(
    threadId: string,
    text: string,
    photoUrl?: string,
    replyId?: string,
    isAuto = false
  ) {
    const timestamp = currentClockLabel();
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unread: false,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: 'host',
                  text,
                  timestamp,
                  isAuto,
                  photoUrl,
                },
              ],
            }
          : t
      )
    );

    if (replyId) {
      setReplies((prev) =>
        prev.map((r) => (r.id === replyId ? { ...r, usedCount: r.usedCount + 1 } : r))
      );
    }

    showToast('Reply sent to sample chat');
  }

  function handleAddSimulatedGuestMessage(
    guestName: string,
    text: string,
    autoRespond: boolean
  ): string {
    const threadId = `thread-sim-${Date.now()}`;
    const timestamp = currentClockLabel();
    const messages: GuestThread['messages'] = [
      {
        id: `g-${Date.now()}`,
        sender: 'guest',
        text,
        timestamp,
      },
    ];

    let unread = true;
    if (autoRespond) {
      const match = matchQuickReply(text, replies, true);
      if (match) {
        const rendered = renderTemplate(match.reply.body, villa, guestName);
        const photoUrl = match.reply.photoId
          ? photos.find((p) => p.id === match.reply.photoId)?.url
          : undefined;
        messages.push({
          id: `a-${Date.now() + 1}`,
          sender: 'host',
          text: rendered,
          timestamp,
          isAuto: true,
          photoUrl,
        });
        unread = false;
        setReplies((prev) =>
          prev.map((r) =>
            r.id === match.reply.id ? { ...r, usedCount: r.usedCount + 1 } : r
          )
        );
        showToast(`Auto-replied with “${match.reply.title}”`);
      } else {
        showToast('No auto-reply matched yet — try Draft with AI');
      }
    }

    const newThread: GuestThread = {
      id: threadId,
      guestName,
      guestOrigin: 'Test preview',
      arrivalLabel: 'Just now',
      unread,
      messages,
    };

    setThreads((prev) => [newThread, ...prev]);
    return threadId;
  }

  function handleSelectThreadRead(threadId: string) {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unread: false } : t))
    );
  }

  function handleSaveReply(nextReply: QuickReply) {
    setReplies((prev) => {
      const exists = prev.some((r) => r.id === nextReply.id);
      if (exists) {
        return prev.map((r) => (r.id === nextReply.id ? nextReply : r));
      }
      return [nextReply, ...prev];
    });
    showToast('Quick reply saved');
  }

  function handleDeleteReply(id: string) {
    setReplies((prev) => prev.filter((r) => r.id !== id));
    showToast('Reply removed');
  }

  function handleToggleReplyAuto(id: string) {
    setReplies((prev) =>
      prev.map((r) => (r.id === id ? { ...r, autoReply: !r.autoReply } : r))
    );
  }

  function handleSaveTipAsReply(
    title: string,
    body: string,
    kind: 'maps' | 'search',
    sourceUrl?: string
  ) {
    const cleanTitle = title.trim().slice(0, 48);
    const tip: SavedLocalTip = {
      id: `tip-${Date.now()}`,
      title: cleanTitle,
      body: body.trim(),
      kind,
      sourceUrl,
    };
    setSavedTips((prev) => [tip, ...prev]);

    const words = cleanTitle
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3)
      .slice(0, 4);
    const newReply: QuickReply = {
      id: `reply-tip-${Date.now()}`,
      title: cleanTitle,
      category: 'local',
      keywords: words.length > 0 ? words : ['local', 'tip'],
      body: sourceUrl ? `${body.trim()}\n\nLink: ${sourceUrl}` : body.trim(),
      autoReply: false,
      usedCount: 0,
    };
    setReplies((prev) => [newReply, ...prev]);
    showToast(`Saved “${cleanTitle}” to Quick Replies`);
  }

  function handleSaveEditedPhoto(photo: VillaPhoto) {
    setPhotos((prev) => [photo, ...prev]);
    showToast('Edited photo added to Reply Kit');
  }

  function handleDeletePhoto(id: string) {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    setReplies((prev) =>
      prev.map((r) => (r.photoId === id ? { ...r, photoId: undefined } : r))
    );
    showToast('Photo removed from kit');
  }

  function handleApplyPreset(preset: VillaProfile) {
    setVilla(preset);
    showToast(`Switched to ${preset.villaName}`);
  }

  const unreadCount = threads.filter((t) => t.unread).length;

  return (
    <div className="min-h-dvh bg-[#F6F7F4] text-[#16261E] flex flex-col">
      {/* Desktop 3-zone top bar / Mobile compact 48px header */}
      <header className="sticky top-0 z-30 h-12 md:h-16 bg-white/95 backdrop-blur-md border-b border-[#E2E7E0]">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('inbox')}
            className="font-display text-xl font-semibold tracking-tight text-[#16261E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            CeylonReply
          </button>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52635A]"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#1D6F4E] font-semibold underline underline-offset-8 decoration-2'
                      : 'hover:text-[#16261E]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              setActiveTab('inbox');
              window.setTimeout(() => {
                document.getElementById('test-guest-message')?.focus();
              }, 80);
            }}
            className="min-h-[36px] md:min-h-[42px] px-4 rounded-xl bg-[#1D6F4E] text-white text-xs md:text-sm font-semibold hover:bg-[#15553B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Test Reply
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 md:pb-12">
        {activeTab === 'inbox' && (
          <InboxScreen
            villa={villa}
            threads={threads}
            replies={replies}
            photos={photos}
            autoReplyEnabled={autoReplyEnabled}
            onToggleAutoReply={setAutoReplyEnabled}
            onSendReply={handleSendReply}
            onAddSimulatedGuestMessage={handleAddSimulatedGuestMessage}
            onSelectThreadRead={handleSelectThreadRead}
            onOpenReplies={() => setActiveTab('replies')}
          />
        )}

        {activeTab === 'replies' && (
          <RepliesScreen
            villa={villa}
            replies={replies}
            photos={photos}
            onSaveReply={handleSaveReply}
            onDeleteReply={handleDeleteReply}
            onToggleReplyAuto={handleToggleReplyAuto}
          />
        )}

        {activeTab === 'villa' && (
          <VillaScreen
            villa={villa}
            onUpdateVilla={setVilla}
            onApplyPreset={handleApplyPreset}
          />
        )}

        {activeTab === 'guide' && (
          <GuideScreen
            villa={villa}
            savedTips={savedTips}
            onSaveTipAsReply={handleSaveTipAsReply}
          />
        )}

        {activeTab === 'photos' && (
          <PhotosScreen
            photos={photos}
            onSaveEditedPhoto={handleSaveEditedPhoto}
            onDeletePhoto={handleDeletePhoto}
          />
        )}
      </main>

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 -translate-x-1/2 bottom-20 md:bottom-6 z-50 rounded-2xl bg-[#16261E] px-4 py-2.5 text-sm font-medium text-white shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation (60px height + safe area = ~13% combined sticky with 48px top bar) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#DCE2DA] bg-white/95 backdrop-blur-md pb-safe"
        aria-label="Bottom navigation"
      >
        <div className="grid grid-cols-5 h-[60px]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                  active ? 'text-[#1D6F4E]' : 'text-[#607067]'
                }`}
              >
                <div className="relative">
                  <Icon className="h-[21px] w-[21px]" strokeWidth={active ? 2.4 : 1.85} />
                  {item.id === 'inbox' && unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#1D6F4E] text-[10px] font-mono font-semibold text-white flex items-center justify-center tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-medium tracking-tight leading-none">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
