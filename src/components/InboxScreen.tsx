import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Send,
  Wand2,
} from 'lucide-react';
import type { GuestThread, QuickReply, VillaPhoto, VillaProfile } from '../types';
import {
  buildWhatsAppLink,
  currentClockLabel,
  getCategoryLabel,
  matchQuickReply,
  renderTemplate,
} from '../lib/matcher';
import { PhotoFrame } from './PhotoFrame';

interface InboxScreenProps {
  villa: VillaProfile;
  threads: GuestThread[];
  replies: QuickReply[];
  photos: VillaPhoto[];
  autoReplyEnabled: boolean;
  onToggleAutoReply: (enabled: boolean) => void;
  onSendReply: (threadId: string, text: string, photoUrl?: string, replyId?: string, isAuto?: boolean) => void;
  onAddSimulatedGuestMessage: (guestName: string, text: string, autoRespond: boolean) => string;
  onSelectThreadRead: (threadId: string) => void;
  onOpenReplies: () => void;
}

const TEST_PROMPTS = [
  'What is the Wi-Fi password?',
  'Can we drop our bags early?',
  'What time is breakfast?',
  'Where can we get good hoppers?',
];

function renderWhatsAppBold(text: string) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <strong key={idx} className="font-semibold text-[#16261E]">
          {part.slice(1, -1)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function InboxScreen({
  villa,
  threads,
  replies,
  photos,
  autoReplyEnabled,
  onToggleAutoReply,
  onSendReply,
  onAddSimulatedGuestMessage,
  onSelectThreadRead,
  onOpenReplies,
}: InboxScreenProps) {
  const [selectedId, setSelectedId] = useState<string>(threads[0]?.id ?? '');
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [testMessage, setTestMessage] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const selectedThread = useMemo(
    () => threads.find((t) => t.id === selectedId) ?? threads[0] ?? null,
    [threads, selectedId]
  );

  const latestGuestMsg = useMemo(() => {
    if (!selectedThread) return null;
    for (let i = selectedThread.messages.length - 1; i >= 0; i--) {
      if (selectedThread.messages[i].sender === 'guest') {
        return selectedThread.messages[i];
      }
    }
    return null;
  }, [selectedThread]);

  const suggestedMatch = useMemo(() => {
    if (!latestGuestMsg) return null;
    return matchQuickReply(latestGuestMsg.text, replies, false);
  }, [latestGuestMsg, replies]);

  const suggestedRendered = useMemo(() => {
    if (!suggestedMatch || !selectedThread) return '';
    return renderTemplate(suggestedMatch.reply.body, villa, selectedThread.guestName);
  }, [suggestedMatch, selectedThread, villa]);

  const suggestedPhoto = useMemo(() => {
    if (!suggestedMatch?.reply.photoId) return undefined;
    return photos.find((p) => p.id === suggestedMatch.reply.photoId);
  }, [suggestedMatch, photos]);

  useEffect(() => {
    setDraftText(suggestedRendered);
    setAiError(null);
  }, [selectedId, suggestedRendered]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [selectedThread?.messages.length]);

  const unreadCount = threads.filter((t) => t.unread).length;

  function handleSelectThread(id: string) {
    setSelectedId(id);
    setMobileShowChat(true);
    onSelectThreadRead(id);
  }

  async function handleCopy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  }

  function handleSendCurrent() {
    if (!selectedThread) return;
    const textToSend = draftText.trim();
    if (!textToSend) return;
    const shouldAttachPhoto =
      suggestedPhoto && textToSend === suggestedRendered ? suggestedPhoto.url : undefined;
    const matchedId =
      suggestedMatch && textToSend === suggestedRendered ? suggestedMatch.reply.id : undefined;

    onSendReply(selectedThread.id, textToSend, shouldAttachPhoto, matchedId, false);
    setDraftText('');
  }

  async function handleDraftWithAI() {
    if (!selectedThread || !latestGuestMsg) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const response = await fetch('/api/assistant/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: selectedThread.guestName,
          message: latestGuestMsg.text,
          villa,
          savedReplies: replies.map((r) => ({
            title: r.title,
            category: r.category,
            body: renderTemplate(r.body, villa, selectedThread.guestName),
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not draft a reply right now.');
      }
      setDraftText(data.reply || '');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Could not reach helper.');
    } finally {
      setAiLoading(false);
    }
  }

  function handleSimulateMessage(rawText?: string) {
    const incoming = (rawText ?? testMessage).trim();
    if (!incoming) return;
    const newThreadId = onAddSimulatedGuestMessage('Sample Guest', incoming, autoReplyEnabled);
    setSelectedId(newThreadId);
    setMobileShowChat(true);
    setTestMessage('');
  }

  const quickReplyCount = replies.filter((r) => r.autoReply).length;

  return (
    <div className="space-y-5">
      {/* Compact Hero / Auto-reply Banner */}
      <section className="rounded-3xl border border-[#DCE2DA] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#52635A]">
              {villa.villaName}
              <span aria-hidden="true" className="mx-2">·</span>
              {quickReplyCount} auto-replies active
              {unreadCount > 0 && (
                <>
                  <span aria-hidden="true" className="mx-2">·</span>
                  <span className="font-semibold text-[#1D6F4E] tabular-nums">
                    {unreadCount} waiting
                  </span>
                </>
              )}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-[#16261E] sm:text-3xl">
              Guest messages
            </h1>
            <p className="max-w-xl text-sm text-[#52635A] leading-relaxed">
              Match everyday WhatsApp questions to your saved villa facts in one tap, or test how your auto-reply answers below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onToggleAutoReply(!autoReplyEnabled)}
              className={`min-h-[48px] px-5 rounded-2xl text-sm font-semibold transition-colors flex items-center gap-3 cursor-pointer ${
                autoReplyEnabled
                  ? 'bg-[#1D6F4E] text-white hover:bg-[#15553B]'
                  : 'bg-[#EEF1EC] text-[#16261E] hover:bg-[#E1E6DF]'
              }`}
              aria-pressed={autoReplyEnabled}
            >
              <span>Auto-reply {autoReplyEnabled ? 'On' : 'Paused'}</span>
              <span
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  autoReplyEnabled ? 'bg-white/25' : 'bg-[#BAC3B8]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                    autoReplyEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Try a guest message bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSimulateMessage();
          }}
          className="mt-5 pt-5 border-t border-[#EEF1EC]"
        >
          <label
            htmlFor="test-guest-message"
            className="block text-xs font-medium text-[#52635A] mb-2"
          >
            Try a sample guest question to preview your helper
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="test-guest-message"
              type="text"
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
              placeholder="e.g. What is the gate code and Wi-Fi password?"
              className="min-h-[48px] flex-1 rounded-2xl border border-[#DCE2DA] bg-[#F6F7F4] px-4 text-sm text-[#16261E] placeholder:text-[#74847B] focus:border-[#1D6F4E] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[48px] px-5 rounded-2xl bg-[#16261E] text-white text-sm font-semibold hover:bg-[#243B30] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Test Auto-Reply
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {TEST_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSimulateMessage(prompt)}
                className="min-h-[38px] px-3.5 rounded-xl bg-[#F6F7F4] border border-[#E2E7E0] text-xs font-medium text-[#314239] hover:border-[#1D6F4E] hover:text-[#1D6F4E] transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </form>
      </section>

      {/* Main Inbox Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Thread List */}
        <div
          className={`lg:col-span-5 rounded-3xl border border-[#DCE2DA] bg-white overflow-hidden flex flex-col ${
            mobileShowChat ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="px-5 py-4 border-b border-[#EEF1EC] flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#16261E]">Recent chats</h2>
            <span className="text-xs font-medium text-[#52635A] tabular-nums">
              {threads.length} sample guests
            </span>
          </div>

          {threads.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
              <MessageCircle className="h-9 w-9 text-[#8B9A91] mb-3" />
              <p className="text-base font-semibold text-[#16261E]">Quiet courtyard today</p>
              <p className="mt-1 text-sm text-[#52635A] max-w-xs">
                Try typing a guest question above to see how your WhatsApp helper replies.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EEF1EC] overflow-y-auto">
              {threads.map((thread) => {
                const lastMsg = thread.messages[thread.messages.length - 1];
                const isSelected = selectedThread?.id === thread.id;
                const match = lastMsg?.sender === 'guest'
                  ? matchQuickReply(lastMsg.text, replies, false)
                  : null;

                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => handleSelectThread(thread.id)}
                    className={`w-full text-left px-5 py-4 min-h-[76px] transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#E8F2ED]'
                        : 'hover:bg-[#F6F7F4]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-[#52635A]">
                        <span className="font-semibold text-[15px] text-[#16261E] truncate">
                          {thread.guestName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{thread.guestOrigin}</span>
                      </div>
                      <p className="mt-1 text-sm text-[#3F5147] line-clamp-2 leading-snug">
                        {lastMsg?.sender === 'host' ? `You: ${lastMsg.text}` : lastMsg?.text}
                      </p>
                      <p className="mt-1.5 text-xs text-[#52635A]">
                        {thread.arrivalLabel}
                        {match ? (
                          <>
                            <span aria-hidden="true" className="mx-1.5">·</span>
                            <span className="font-medium text-[#1D6F4E]">
                              Match: {getCategoryLabel(match.reply.category)}
                            </span>
                          </>
                        ) : lastMsg?.isAuto ? (
                          <>
                            <span aria-hidden="true" className="mx-1.5">·</span>
                            <span className="font-medium text-[#1D6F4E]">Auto-replied</span>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <div className="flex flex-col items-end shrink-0 gap-1.5 pt-0.5">
                      <span className="text-[11px] font-mono tabular-nums text-[#52635A]">
                        {lastMsg?.timestamp || currentClockLabel()}
                      </span>
                      {thread.unread && (
                        <span className="text-[11px] font-semibold text-[#1D6F4E]">
                          New
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Active Chat Preview & One-Tap Send */}
        <div
          className={`lg:col-span-7 rounded-3xl border border-[#DCE2DA] bg-white overflow-hidden flex flex-col min-h-[540px] ${
            mobileShowChat ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {selectedThread ? (
            <>
              {/* Chat Header */}
              <div className="px-4 sm:px-5 py-3.5 border-b border-[#EEF1EC] flex items-center justify-between gap-3 bg-white">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#16261E] hover:bg-[#F6F7F4] cursor-pointer"
                    aria-label="Back to chats"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold text-[#16261E] truncate">
                      {selectedThread.guestName}
                    </h2>
                    <p className="text-xs text-[#52635A] truncate">
                      {selectedThread.guestOrigin}
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      {selectedThread.arrivalLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenReplies}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#F6F7F4] text-xs font-semibold text-[#16261E] hover:bg-[#E8F2ED] hover:text-[#1D6F4E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Edit Replies
                </button>
              </div>

              {/* WhatsApp-style Message Stream */}
              <div className="whatsapp-wallpaper flex-1 p-4 sm:p-5 space-y-3 overflow-y-auto max-h-[380px]">
                {selectedThread.messages.map((msg) => {
                  const isHost = msg.sender === 'host';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isHost ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs whitespace-pre-line ${
                          isHost
                            ? 'bg-[#D9FDD3] text-[#16261E] rounded-tr-sm'
                            : 'bg-white text-[#16261E] rounded-tl-sm'
                        }`}
                      >
                        {msg.photoUrl && (
                          <PhotoFrame
                            src={msg.photoUrl}
                            alt="Attached arrival photo"
                            className="mb-2.5 rounded-xl aspect-[4/3] w-full max-w-[260px]"
                          />
                        )}
                        <div>{renderWhatsAppBold(msg.text)}</div>
                        <div className="mt-1.5 flex items-center justify-end gap-2 text-[11px] font-mono tabular-nums text-[#52635A]">
                          {msg.isAuto && <span>Auto-reply</span>}
                          <span>{msg.timestamp}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Composer & Instant Match */}
              <div className="p-4 sm:p-5 border-t border-[#EEF1EC] bg-white space-y-3">
                {suggestedMatch ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52635A]">
                    <span>
                      Matched reply:{' '}
                      <strong className="font-semibold text-[#16261E]">
                        {suggestedMatch.reply.title}
                      </strong>
                      {suggestedMatch.matchedKeywords.length > 0 && (
                        <>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span>keyword “{suggestedMatch.matchedKeywords[0]}”</span>
                        </>
                      )}
                    </span>
                    {suggestedPhoto && (
                      <span className="font-medium text-[#1D6F4E]">
                        Photo attached: {suggestedPhoto.title}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-[#52635A]">
                    No saved keyword matched yet. Edit a reply or tap Draft with AI to write one from your villa facts.
                  </div>
                )}

                <textarea
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  rows={4}
                  placeholder="Write or pick a WhatsApp reply…"
                  className="w-full rounded-2xl border border-[#DCE2DA] bg-[#F6F7F4] p-3.5 text-sm leading-relaxed text-[#16261E] placeholder:text-[#74847B] focus:border-[#1D6F4E] focus:bg-white focus:outline-none resize-none"
                />

                {aiError && (
                  <p className="rounded-xl bg-[#FBF3E6] px-3.5 py-2.5 text-xs font-medium text-[#804D0B]">
                    {aiError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleSendCurrent}
                    disabled={!draftText.trim()}
                    className="min-h-[48px] flex-1 sm:flex-none px-5 rounded-2xl bg-[#1D6F4E] text-white text-sm font-semibold hover:bg-[#15553B] disabled:opacity-45 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>Send Reply</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDraftWithAI}
                    disabled={aiLoading || !latestGuestMsg}
                    className="min-h-[48px] px-4 rounded-2xl bg-[#F6F7F4] border border-[#DCE2DA] text-sm font-medium text-[#16261E] hover:border-[#1D6F4E] hover:text-[#1D6F4E] disabled:opacity-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Wand2 className="h-4 w-4" />
                    <span>{aiLoading ? 'Drafting…' : 'Draft with AI'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(draftText, 'draft')}
                    disabled={!draftText.trim()}
                    className="min-h-[48px] px-4 rounded-2xl bg-[#F6F7F4] border border-[#DCE2DA] text-sm font-medium text-[#16261E] hover:border-[#1D6F4E] disabled:opacity-45 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {copiedKey === 'draft' ? (
                      <>
                        <Check className="h-4 w-4 text-[#1D6F4E]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  {draftText.trim() && (
                    <a
                      href={buildWhatsAppLink(draftText.trim())}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[48px] px-4 rounded-2xl bg-[#E8F2ED] text-sm font-semibold text-[#1D6F4E] hover:bg-[#D7EAE0] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <span>Open WhatsApp</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
              <MessageCircle className="h-10 w-10 text-[#8B9A91] mb-3" />
              <p className="text-lg font-semibold text-[#16261E]">Pick a guest chat</p>
              <p className="mt-1 text-sm text-[#52635A] max-w-sm">
                Tap any message on the left to preview the matched reply, copy it, or open it straight in WhatsApp.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
