import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Flag,
  MoreVertical,
  Send,
  ShieldAlert,
  Star,
  WifiOff,
  X,
} from 'lucide-react';
import {
  AstrologerProfile,
  RefundStatus,
  SAMPLE_ASTROLOGER_REPLIES,
  SESSION_PROBLEM_REASONS,
  SessionProblemReason,
} from '../data/astrologyData';
import {
  deductChatMinute,
  evaluateChatNonResponse,
  isLowWalletBalance,
} from '../utils/astrologyLogic';

interface ChatSessionModalProps {
  astrologer: AstrologerProfile;
  walletBalanceInr: number;
  reportedMessageIds: ReadonlyArray<string>;
  accentColor: string;
  headingFontClass: string;
  surfaceStyle: React.CSSProperties;
  mutedSurfaceStyle: React.CSSProperties;
  onDeductBalance: (nextBalanceInr: number) => void;
  onReportMessage: (messageId: string) => void;
  onCompleteSession: (summary: {
    astrologer: AstrologerProfile;
    durationSeconds: number;
    amountDeductedInr: number;
    ratingGiven: number;
    ratingComment?: string;
    refundStatus: RefundStatus;
    problemReason?: string;
    problemDetails?: string;
  }) => void;
  onReportAstrologer: (astrologer: AstrologerProfile) => void;
  onBlockAstrologer: (astrologer: AstrologerProfile) => void;
  onOpenWallet: () => void;
  onCloseWithoutSaving: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'astrologer';
  text: string;
  timeLabel: string;
}

export function ChatSessionModal({
  astrologer,
  walletBalanceInr,
  reportedMessageIds,
  accentColor,
  headingFontClass,
  surfaceStyle,
  mutedSurfaceStyle,
  onDeductBalance,
  onReportMessage,
  onCompleteSession,
  onReportAstrologer,
  onBlockAstrologer,
  onOpenWallet,
  onCloseWithoutSaving,
}: ChatSessionModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm_init',
      sender: 'astrologer',
      text: `Namaste! I am ${astrologer.name}. Share your question and birth details whenever you are ready.`,
      timeLabel: '00:00',
    },
  ]);
  const [draft, setDraft] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [amountDeducted, setAmountDeducted] = useState(0);
  const [connectionState, setConnectionState] = useState<'idle' | 'reconnecting' | 'connected'>('idle');
  const [awaitingReplySeconds, setAwaitingReplySeconds] = useState<number | null>(null);
  const [nonResponseBanner, setNonResponseBanner] = useState<string | null>(null);

  const [showZeroBalanceDialog, setShowZeroBalanceDialog] = useState(
    walletBalanceInr <= 0,
  );
  const [showSummaryDialog, setShowSummaryDialog] = useState(false);
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingComment, setRatingComment] = useState('');
  const [refundStatus, setRefundStatus] = useState<RefundStatus>('Not required');
  const [showProblemForm, setShowProblemForm] = useState(false);
  const [problemReason, setProblemReason] = useState<SessionProblemReason>(
    SESSION_PROBLEM_REASONS[0],
  );
  const [problemDetails, setProblemDetails] = useState('');
  const [problemSubmittedNotice, setProblemSubmittedNotice] = useState<string | null>(null);
  const [showSafetyMenu, setShowSafetyMenu] = useState(false);
  const [safetyBanner, setSafetyBanner] = useState<string | null>(null);

  const balanceRef = useRef(walletBalanceInr);
  balanceRef.current = walletBalanceInr;

  const replyCursorRef = useRef(0);

  // Simulated brief dropped connection in chat: Reconnecting... (3s) -> Connected
  useEffect(() => {
    const startReconnect = window.setTimeout(() => {
      setConnectionState('reconnecting');
    }, 3500);
    const finishReconnect = window.setTimeout(() => {
      setConnectionState('connected');
    }, 6500);
    const clearConnected = window.setTimeout(() => {
      setConnectionState('idle');
    }, 13000);

    return () => {
      window.clearTimeout(startReconnect);
      window.clearTimeout(finishReconnect);
      window.clearTimeout(clearConnected);
    };
  }, []);

  useEffect(() => {
    if (showZeroBalanceDialog || showSummaryDialog) return;

    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (next > 0 && next % 60 === 0 && !nonResponseBanner) {
          const billing = deductChatMinute(balanceRef.current, astrologer.pricePerMinute);
          onDeductBalance(billing.nextBalanceInr);
          setAmountDeducted((sum) => sum + billing.deductedInr);
          if (billing.depleted) {
            setShowZeroBalanceDialog(true);
          }
        }
        return next;
      });

      setAwaitingReplySeconds((wait) => {
        if (wait === null) return null;
        const nextWait = wait + 1;
        const check = evaluateChatNonResponse(nextWait);
        if (check.timedOut && check.message) {
          setNonResponseBanner(check.message);
          return null;
        }
        return nextWait;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [
    astrologer.pricePerMinute,
    nonResponseBanner,
    onDeductBalance,
    showSummaryDialog,
    showZeroBalanceDialog,
  ]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;

    if (walletBalanceInr <= 0) {
      setShowZeroBalanceDialog(true);
      return;
    }

    const userMsg: ChatMessage = {
      id: `m_${Date.now()}`,
      sender: 'user',
      text,
      timeLabel: formatTimer(elapsedSeconds),
    };
    setMessages((prev) => [...prev, userMsg]);
    setDraft('');
    setAwaitingReplySeconds(0);
    setNonResponseBanner(null);

    const replyIndex = replyCursorRef.current;
    replyCursorRef.current += 1;

    window.setTimeout(() => {
      setAwaitingReplySeconds(null);
      setMessages((prev) => [
        ...prev,
        {
          id: `r_${Date.now()}`,
          sender: 'astrologer',
          text: SAMPLE_ASTROLOGER_REPLIES[replyIndex % SAMPLE_ASTROLOGER_REPLIES.length],
          timeLabel: formatTimer(elapsedSeconds),
        },
      ]);
    }, 550);
  };

  const lowBalance = isLowWalletBalance(walletBalanceInr, astrologer.pricePerMinute);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-session-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
    >
      <div
        style={surfaceStyle}
        className="w-full max-w-2xl h-[84vh] rounded-3xl flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Chat Header */}
        <div className="px-5 py-4 border-b border-current/10 flex items-center justify-between gap-4 relative">
          <div>
            <h2 id="chat-session-title" className={`${headingFontClass} text-lg font-bold`}>
              {astrologer.name}
            </h2>
            <p className="text-xs opacity-80 tabular-nums" data-testid="chat-timer-balance">
              Timer: {formatTimer(elapsedSeconds)} · Balance: ₹{walletBalanceInr} · ₹
              {astrologer.pricePerMinute}/min
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSummaryDialog(true)}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: `${accentColor}26`,
                color: accentColor,
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: `${accentColor}48`,
              }}
            >
              End Chat
            </button>
            <button
              type="button"
              onClick={() => setShowSafetyMenu((v) => !v)}
              aria-label="Chat safety menu"
              className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onCloseWithoutSaving}
              aria-label="Close chat window"
              className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {showSafetyMenu && (
            <div
              style={surfaceStyle}
              className="absolute right-5 top-16 w-48 rounded-2xl p-2 shadow-2xl z-20 space-y-1"
            >
              <button
                type="button"
                onClick={() => {
                  onReportAstrologer(astrologer);
                  setShowSafetyMenu(false);
                  setSafetyBanner(`Report submitted for ${astrologer.name}.`);
                }}
                className="w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center gap-2 hover:bg-current/10 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5 text-amber-400" />
                <span>Report</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onBlockAstrologer(astrologer);
                  setShowSafetyMenu(false);
                  onCloseWithoutSaving();
                }}
                className="w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center gap-2 text-rose-400 hover:bg-current/10 cursor-pointer"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Block</span>
              </button>
            </div>
          )}
        </div>

        {/* Chat Safety Start Warning */}
        <div
          role="note"
          data-testid="chat-safety-warning"
          className="px-5 py-2 bg-amber-500/12 border-b border-amber-400/25 flex items-center gap-2 text-xs font-medium text-amber-200"
        >
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
          <span>Do not share bank details, OTPs, or passwords.</span>
        </div>

        {/* Connection Reconnect / Non-Response Banners */}
        {connectionState === 'reconnecting' && (
          <div
            role="status"
            data-testid="chat-reconnect-banner"
            className="px-5 py-2 bg-amber-500/20 border-b border-amber-400/35 flex items-center gap-2 text-xs font-semibold text-amber-200"
          >
            <WifiOff className="w-4 h-4 shrink-0 text-amber-400" />
            <span>Reconnecting...</span>
          </div>
        )}
        {connectionState === 'connected' && (
          <div
            role="status"
            data-testid="chat-connected-banner"
            className="px-5 py-2 bg-emerald-500/20 border-b border-emerald-400/35 flex items-center gap-2 text-xs font-semibold text-emerald-300"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Connected</span>
          </div>
        )}
        {nonResponseBanner && (
          <div
            role="alert"
            className="px-5 py-2.5 bg-rose-500/15 border-b border-rose-400/35 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <span className="font-medium text-rose-200">{nonResponseBanner}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNonResponseBanner(null)}
                className="underline font-semibold cursor-pointer"
                style={{ color: accentColor }}
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => {
                  setRefundStatus('Under review');
                  setShowProblemForm(true);
                  setShowSummaryDialog(true);
                }}
                className="underline font-semibold text-rose-300 cursor-pointer"
              >
                Request refund
              </button>
            </div>
          </div>
        )}

        {safetyBanner && (
          <div role="status" className="px-5 py-2 bg-emerald-500/15 border-b border-emerald-400/30 text-xs font-semibold text-emerald-300">
            {safetyBanner}
          </div>
        )}

        {/* Low Balance Warning */}
        {lowBalance && (
          <div
            role="alert"
            className="px-5 py-2.5 bg-amber-500/20 border-b border-amber-400/30 flex items-center justify-between gap-3 text-xs"
          >
            <span className="inline-flex items-center gap-2 font-medium text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
              Low wallet balance (₹{walletBalanceInr} left at ₹{astrologer.pricePerMinute}/min).
            </span>
            <button
              type="button"
              onClick={onOpenWallet}
              className="font-semibold underline cursor-pointer shrink-0"
              style={{ color: accentColor }}
            >
              Recharge
            </button>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            const isReported = reportedMessageIds.includes(msg.id);
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  style={{
                    backgroundColor: isUser
                      ? `${accentColor}2A`
                      : mutedSurfaceStyle.backgroundColor,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: isUser ? `${accentColor}55` : mutedSurfaceStyle.borderColor,
                  }}
                  className="max-w-[80%] rounded-2xl px-4 py-2.5 space-y-1.5"
                >
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                  <div className="flex items-center justify-between gap-3 text-[11px] opacity-65 tabular-nums">
                    <span>{msg.timeLabel}</span>
                    {!isUser && (
                      <button
                        type="button"
                        disabled={isReported}
                        onClick={() => {
                          onReportMessage(msg.id);
                          setSafetyBanner('Message reported for moderation review.');
                        }}
                        aria-label={`Report message ${msg.id}`}
                        className="inline-flex items-center gap-1 font-semibold hover:opacity-100 cursor-pointer disabled:opacity-50"
                      >
                        <Flag className="w-3 h-3" />
                        <span>{isReported ? 'Reported' : 'Report'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Message Input */}
        <form
          onSubmit={handleSend}
          className="p-4 border-t border-current/10 flex items-center gap-3"
        >
          <label htmlFor="chat-message-input" className="sr-only">
            Message input
          </label>
          <input
            id="chat-message-input"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask your question..."
            style={mutedSurfaceStyle}
            className="flex-1 min-h-[44px] px-4 rounded-xl text-sm outline-none focus-visible:ring-2"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="min-h-[44px] px-4 rounded-xl font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: accentColor,
              color: '#111116',
            }}
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>

      {/* Zero Balance Recharge Dialog */}
      {showZeroBalanceDialog && !showSummaryDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="recharge-prompt-title"
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60"
        >
          <div style={surfaceStyle} className="w-full max-w-sm rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 id="recharge-prompt-title" className={`${headingFontClass} text-xl font-bold`}>
              Recharge to continue
            </h3>
            <p className="text-sm opacity-85">
              Your wallet balance has reached ₹0. Top up your wallet to continue chatting with{' '}
              {astrologer.name}.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowZeroBalanceDialog(false);
                  setShowSummaryDialog(true);
                }}
                className="min-h-[42px] px-4 rounded-xl text-sm cursor-pointer"
              >
                End Chat
              </button>
              <button
                type="button"
                onClick={onOpenWallet}
                className="min-h-[42px] px-5 rounded-xl text-sm font-semibold cursor-pointer"
                style={{
                  backgroundColor: accentColor,
                  color: '#111116',
                }}
              >
                Go to Wallet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* End Chat Summary, Rating Comment & Session Problem/Refund Reporting Dialog */}
      {showSummaryDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="chat-summary-title"
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/65"
        >
          <div
            style={surfaceStyle}
            className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="chat-summary-title" className={`${headingFontClass} text-2xl font-bold`}>
                  Session Summary
                </h3>
                <p className="text-xs opacity-75 mt-1">{astrologer.name}</p>
              </div>
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0"
                style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
                data-testid="chat-summary-refund-status"
              >
                Refund status: {refundStatus}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 py-3 border-y border-current/10 text-sm tabular-nums">
              <div>
                <p className="text-xs opacity-65">Duration</p>
                <p className="text-lg font-bold mt-0.5">{formatTimer(elapsedSeconds)}</p>
              </div>
              <div>
                <p className="text-xs opacity-65">Amount Deducted</p>
                <p className="text-lg font-bold mt-0.5" style={{ color: accentColor }}>
                  ₹{amountDeducted}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Rate your consultation (1 to 5 stars)</p>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((starVal) => {
                  const active = starVal <= ratingStars;
                  return (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setRatingStars(starVal)}
                      aria-label={`Rate ${starVal} stars`}
                      aria-pressed={active}
                      className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center cursor-pointer hover:bg-current/10"
                    >
                      <Star
                        className={`w-6 h-6 ${active ? 'fill-current' : 'opacity-40'}`}
                        style={{ color: active ? accentColor : undefined }}
                      />
                    </button>
                  );
                })}
              </div>

              <label htmlFor="rating-comment-input" className="sr-only">
                Optional review comment
              </label>
              <textarea
                id="rating-comment-input"
                rows={2}
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                placeholder="Optional comment for this review..."
                style={mutedSurfaceStyle}
                className="w-full p-3 rounded-xl text-xs outline-none resize-none"
              />
            </div>

            {/* Report a problem with this session */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => setShowProblemForm((v) => !v)}
                className="text-xs font-semibold inline-flex items-center gap-1.5 underline cursor-pointer opacity-85 hover:opacity-100"
              >
                <Flag className="w-3.5 h-3.5 text-amber-400" />
                <span>Report a problem with this session</span>
              </button>

              {problemSubmittedNotice && (
                <p role="status" className="text-xs font-semibold text-emerald-400">
                  {problemSubmittedNotice}
                </p>
              )}

              {showProblemForm && (
                <div style={mutedSurfaceStyle} className="rounded-2xl p-4 space-y-3">
                  <div>
                    <label htmlFor="chat-problem-reason" className="block text-[11px] opacity-75 mb-1">
                      Reason
                    </label>
                    <select
                      id="chat-problem-reason"
                      value={problemReason}
                      onChange={(e) => setProblemReason(e.target.value as SessionProblemReason)}
                      style={surfaceStyle}
                      className="w-full min-h-[38px] px-3 rounded-xl text-xs font-semibold outline-none"
                    >
                      {SESSION_PROBLEM_REASONS.map((reason) => (
                        <option key={reason} value={reason}>
                          {reason}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    value={problemDetails}
                    onChange={(e) => setProblemDetails(e.target.value)}
                    placeholder="Describe the issue..."
                    style={surfaceStyle}
                    className="w-full p-2.5 rounded-xl text-xs outline-none resize-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setRefundStatus('Under review');
                      setShowProblemForm(false);
                      setProblemSubmittedNotice(
                        'We will review this and get back to you within 48 hours.',
                      );
                    }}
                    className="min-h-[38px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{ backgroundColor: `${accentColor}2A`, color: accentColor }}
                  >
                    Submit Problem Report
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                onCompleteSession({
                  astrologer,
                  durationSeconds: Math.max(1, elapsedSeconds),
                  amountDeductedInr: amountDeducted,
                  ratingGiven: ratingStars,
                  ratingComment: ratingComment.trim() || undefined,
                  refundStatus,
                  problemReason: problemSubmittedNotice ? problemReason : undefined,
                  problemDetails: problemSubmittedNotice ? problemDetails : undefined,
                })
              }
              className="w-full min-h-[48px] rounded-xl font-semibold text-sm cursor-pointer"
              style={{
                backgroundColor: accentColor,
                color: '#111116',
              }}
            >
              Submit Rating &amp; Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
