import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Flag,
  Search,
  Send,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  ConsultationRecord,
  HELP_FAQS,
  LEGAL_DOCUMENTS,
  LegalDocument,
  SESSION_PROBLEM_REASONS,
  SessionProblemReason,
} from '../data/astrologyData';
import { buildSessionSummaryText } from '../utils/astrologyLogic';

export type SupportLegalModalType = 'history' | 'help' | 'account' | 'legal';

interface SupportAndLegalModalsProps {
  modalType: SupportLegalModalType;
  initialLegalId?: LegalDocument['id'];
  accentColor: string;
  headingFontClass: string;
  surfaceStyle: React.CSSProperties;
  mutedSurfaceStyle: React.CSSProperties;
  consultations: ReadonlyArray<ConsultationRecord>;
  userName: string;
  userEmail: string;
  userPhone: string;
  isUnder18: boolean;
  accountDeletionRequested: boolean;
  onReportSessionProblem: (consultationId: string, reason: string, details: string) => void;
  onDownloadMyData: () => void;
  onRequestAccountDeletion: () => void;
  onClose: () => void;
}

export function SupportAndLegalModals({
  modalType,
  initialLegalId = 'terms',
  accentColor,
  headingFontClass,
  surfaceStyle,
  mutedSurfaceStyle,
  consultations,
  userName,
  userEmail,
  userPhone,
  isUnder18,
  accountDeletionRequested,
  onReportSessionProblem,
  onDownloadMyData,
  onRequestAccountDeletion,
  onClose,
}: SupportAndLegalModalsProps) {
  // Chat History search & selected session summary
  const [historySearch, setHistorySearch] = useState('');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [showProblemForm, setShowProblemForm] = useState(false);
  const [problemReason, setProblemReason] = useState<SessionProblemReason>(
    SESSION_PROBLEM_REASONS[0],
  );
  const [problemDetails, setProblemDetails] = useState('');
  const [problemNotice, setProblemNotice] = useState<string | null>(null);
  const [dataExportNotice, setDataExportNotice] = useState<string | null>(null);

  // Help Center FAQs & Support Contact form
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [supportName, setSupportName] = useState(userName);
  const [supportEmail, setSupportEmail] = useState(userEmail);
  const [supportMessage, setSupportMessage] = useState('');
  const [supportSent, setSupportSent] = useState(false);

  // Account Settings double confirmation
  const [deleteStep, setDeleteStep] = useState<0 | 1 | 2>(0);

  // Legal docs switcher
  const [activeLegalId, setActiveLegalId] = useState<LegalDocument['id']>(initialLegalId);

  const selectedRecord = selectedRecordId
    ? consultations.find((c) => c.id === selectedRecordId) ?? null
    : null;

  const filteredConsultations = consultations.filter((c) =>
    c.astrologerName.toLowerCase().includes(historySearch.trim().toLowerCase()),
  );

  const handleDownloadSummary = (record: ConsultationRecord) => {
    const content = buildSessionSummaryText(record);
    try {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ask-the-stars-${record.id}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setDownloadNotice('Summary downloaded as text file.');
    } catch {
      setDownloadNotice('Summary text prepared locally.');
    }
  };

  const handleSendSupport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportName.trim() || !supportEmail.trim() || !supportMessage.trim()) return;
    setSupportSent(true);
    setSupportMessage('');
  };

  const activeLegalDoc =
    LEGAL_DOCUMENTS.find((doc) => doc.id === activeLegalId) ?? LEGAL_DOCUMENTS[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
    >
      <div
        style={surfaceStyle}
        className="w-full max-w-2xl max-h-[88vh] rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col gap-5 overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="support-legal-modal-title" className={`${headingFontClass} text-2xl font-bold`}>
            {modalType === 'history' && 'Chat History & Summaries'}
            {modalType === 'help' && 'Help Center & Contact Support'}
            {modalType === 'account' && 'Account Settings'}
            {modalType === 'legal' && 'Legal & Disclaimers'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. CHAT HISTORY SEARCH + DOWNLOADABLE SUMMARY */}
        {modalType === 'history' && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-55" />
              <label htmlFor="history-search" className="sr-only">
                Search consultations by astrologer name
              </label>
              <input
                id="history-search"
                type="search"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search by astrologer name..."
                style={mutedSurfaceStyle}
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl text-sm outline-none"
              />
            </div>

            {selectedRecord ? (
              <div style={mutedSurfaceStyle} className="rounded-2xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold" style={{ color: accentColor }}>
                      Consultation Summary
                    </p>
                    <h3 className={`${headingFontClass} text-xl font-bold`}>
                      {selectedRecord.astrologerName}
                    </h3>
                    <p className="text-xs opacity-75">{selectedRecord.dateLabel}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs font-semibold px-2.5 py-1 rounded-lg"
                      style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
                    >
                      Refund status: {selectedRecord.refundStatus ?? 'Not required'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRecordId(null);
                        setDownloadNotice(null);
                        setShowProblemForm(false);
                        setProblemNotice(null);
                      }}
                      className="min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer"
                      style={surfaceStyle}
                    >
                      All Sessions
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 py-3 border-y border-current/10 text-xs tabular-nums">
                  <div>
                    <p className="opacity-65">Duration</p>
                    <p className="font-bold text-sm mt-0.5">
                      {Math.max(1, Math.ceil(selectedRecord.durationSeconds / 60))} min
                    </p>
                  </div>
                  <div>
                    <p className="opacity-65">Amount</p>
                    <p className="font-bold text-sm mt-0.5" style={{ color: accentColor }}>
                      ₹{selectedRecord.amountDeductedInr}
                    </p>
                  </div>
                  <div>
                    <p className="opacity-65">Rating</p>
                    <p className="font-bold text-sm mt-0.5">
                      {selectedRecord.ratingGiven ? `${selectedRecord.ratingGiven}/5 ★` : '—'}
                    </p>
                  </div>
                </div>

                <pre className="p-3 rounded-xl bg-black/25 text-xs font-mono whitespace-pre-wrap leading-relaxed">
                  {buildSessionSummaryText(selectedRecord)}
                </pre>

                {downloadNotice && (
                  <p className="text-xs font-semibold text-emerald-400">{downloadNotice}</p>
                )}

                {problemNotice && (
                  <p role="status" className="text-xs font-semibold text-emerald-400">
                    {problemNotice}
                  </p>
                )}

                {showProblemForm && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onReportSessionProblem(selectedRecord.id, problemReason, problemDetails);
                      setShowProblemForm(false);
                      setProblemDetails('');
                      setProblemNotice('We will review this and get back to you within 48 hours.');
                    }}
                    style={surfaceStyle}
                    className="rounded-2xl p-4 space-y-3"
                  >
                    <div>
                      <label htmlFor="hist-problem-reason" className="block text-[11px] opacity-75 mb-1">
                        Reason
                      </label>
                      <select
                        id="hist-problem-reason"
                        value={problemReason}
                        onChange={(e) => setProblemReason(e.target.value as SessionProblemReason)}
                        style={mutedSurfaceStyle}
                        className="w-full min-h-[38px] px-3 rounded-xl text-xs font-semibold outline-none"
                      >
                        {SESSION_PROBLEM_REASONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      value={problemDetails}
                      onChange={(e) => setProblemDetails(e.target.value)}
                      placeholder="Describe the problem with this session..."
                      style={mutedSurfaceStyle}
                      className="w-full p-2.5 rounded-xl text-xs outline-none resize-none"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowProblemForm(false)}
                        className="min-h-[36px] px-3 rounded-lg text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="min-h-[36px] px-4 rounded-lg text-xs font-semibold cursor-pointer"
                        style={{ backgroundColor: accentColor, color: '#111116' }}
                      >
                        Submit Report
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleDownloadSummary(selectedRecord)}
                    className="w-full min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    style={{ backgroundColor: accentColor, color: '#111116' }}
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Summary (.txt)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProblemForm((v) => !v)}
                    style={surfaceStyle}
                    className="w-full min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Flag className="w-4 h-4 text-amber-400" />
                    <span>Report a problem with this session</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredConsultations.length === 0 ? (
                  <p className="text-sm opacity-75 py-4 text-center">
                    No matching sessions found.
                  </p>
                ) : (
                  filteredConsultations.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedRecordId(item.id);
                        setDownloadNotice(null);
                        setShowProblemForm(false);
                        setProblemNotice(null);
                      }}
                      style={mutedSurfaceStyle}
                      className="w-full rounded-2xl p-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:brightness-105 transition-all"
                    >
                      <div>
                        <p className="font-semibold text-sm">{item.astrologerName}</p>
                        <p className="text-xs opacity-70 tabular-nums">
                          {item.channel} · {Math.max(1, Math.ceil(item.durationSeconds / 60))} min ·{' '}
                          {item.dateLabel} · Refund: {item.refundStatus ?? 'Not required'}
                        </p>
                      </div>
                      <div className="text-right tabular-nums">
                        <p className="font-bold text-sm" style={{ color: accentColor }}>
                          ₹{item.amountDeductedInr}
                        </p>
                        <p className="text-[11px] opacity-70">View summary</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* 2. HELP CENTER (5 EXPANDABLE FAQS) + CONTACT SUPPORT FORM */}
        {modalType === 'help' && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="text-sm font-bold" style={{ color: accentColor }}>
                Frequently Asked Questions
              </h3>
              {HELP_FAQS.map((faq, idx) => {
                const open = openFaqIdx === idx;
                return (
                  <div key={faq.question} style={mutedSurfaceStyle} className="rounded-2xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(open ? null : idx)}
                      aria-expanded={open}
                      className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left text-sm font-semibold cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                    </button>
                    {open && (
                      <p className="px-4 pb-4 text-xs sm:text-sm opacity-80 leading-relaxed">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSendSupport} style={mutedSurfaceStyle} className="rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold" style={{ color: accentColor }}>
                Contact Support
              </h3>
              {supportSent && (
                <p role="status" className="text-xs font-semibold text-emerald-400">
                  Support message sent. Thank you for reaching out (sample confirmation).
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={supportName}
                  onChange={(e) => setSupportName(e.target.value)}
                  placeholder="Your Name"
                  style={surfaceStyle}
                  className="min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                  required
                />
                <input
                  type="email"
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  placeholder="Email Address"
                  style={surfaceStyle}
                  className="min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                  required
                />
              </div>
              <textarea
                rows={3}
                value={supportMessage}
                onChange={(e) => setSupportMessage(e.target.value)}
                placeholder="Describe your question or feedback..."
                style={surfaceStyle}
                className="w-full p-3.5 rounded-xl text-sm outline-none resize-none"
                required
              />
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: accentColor, color: '#111116' }}
              >
                <Send className="w-4 h-4" />
                <span>Send Message</span>
              </button>
            </form>
          </div>
        )}

        {/* 3. ACCOUNT SETTINGS (DOWNLOAD DATA + DOUBLE CONFIRM DELETE) */}
        {modalType === 'account' && (
          <div className="space-y-5">
            <div style={mutedSurfaceStyle} className="rounded-2xl p-4 space-y-2 text-sm">
              <p className="font-bold">{userName}</p>
              <p className="text-xs opacity-75">Phone: {userPhone}</p>
              <p className="text-xs opacity-75">Email: {userEmail}</p>
              <p className="text-xs opacity-75">
                Age Verification: {isUnder18 ? 'Under 18 (Paid sessions blocked)' : '18+ confirmed'}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onDownloadMyData();
                    setDataExportNotice('Personal data export downloaded (.txt).');
                  }}
                  className="min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                  style={{ backgroundColor: `${accentColor}24`, color: accentColor }}
                >
                  <Download className="w-4 h-4" />
                  <span>Download my data</span>
                </button>
                {dataExportNotice && (
                  <p role="status" className="text-xs font-semibold text-emerald-400 mt-2">
                    {dataExportNotice}
                  </p>
                )}
              </div>
            </div>

            {accountDeletionRequested ? (
              <div
                role="status"
                style={mutedSurfaceStyle}
                className="rounded-2xl p-5 border border-rose-400/50 space-y-2"
              >
                <p className="text-base font-bold text-rose-400">Deletion requested</p>
                <p className="text-xs opacity-80 leading-relaxed">
                  Your sample account deletion request has been recorded locally. In production,
                  this triggers server verification and permanent data removal.
                </p>
              </div>
            ) : (
              <div
                style={mutedSurfaceStyle}
                className="rounded-2xl p-5 space-y-3 border border-rose-500/30"
              >
                <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Danger Zone</span>
                </div>
                <p className="text-xs opacity-80 leading-relaxed">
                  Deleting your account removes your saved birth profiles, wallet credits, and
                  consultation history.
                </p>

                {deleteStep === 0 && (
                  <button
                    type="button"
                    onClick={() => setDeleteStep(1)}
                    className="min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 bg-rose-500/20 text-rose-300 border border-rose-400/40 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete my account</span>
                  </button>
                )}

                {deleteStep === 1 && (
                  <div className="space-y-3 pt-1">
                    <p className="text-xs font-semibold text-rose-300">
                      Confirmation 1 of 2: Are you sure you want to request account deletion?
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDeleteStep(0)}
                        className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
                        style={surfaceStyle}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteStep(2)}
                        className="min-h-[40px] px-4 rounded-xl text-xs font-semibold bg-rose-500 text-white cursor-pointer"
                      >
                        Yes, continue
                      </button>
                    </div>
                  </div>
                )}

                {deleteStep === 2 && (
                  <div className="space-y-3 pt-1">
                    <p className="text-xs font-semibold text-rose-300">
                      Final Confirmation (2 of 2): This action submits your deletion request.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDeleteStep(0)}
                        className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
                        style={surfaceStyle}
                      >
                        Keep Account
                      </button>
                      <button
                        type="button"
                        onClick={onRequestAccountDeletion}
                        className="min-h-[40px] px-4 rounded-xl text-xs font-semibold bg-rose-600 text-white cursor-pointer"
                      >
                        Confirm Delete Account
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 4. LEGAL PAGES (TERMS, PRIVACY, REFUND, DISCLAIMER) */}
        {modalType === 'legal' && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Legal documents">
              {LEGAL_DOCUMENTS.map((doc) => {
                const active = doc.id === activeLegalDoc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveLegalId(doc.id)}
                    className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: active ? accentColor : mutedSurfaceStyle.backgroundColor,
                      color: active ? '#111116' : undefined,
                    }}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{doc.title}</span>
                  </button>
                );
              })}
            </div>

            <article style={mutedSurfaceStyle} className="rounded-2xl p-5 space-y-3">
              <h3 className={`${headingFontClass} text-xl font-bold`}>{activeLegalDoc.title}</h3>
              {activeLegalDoc.sections.map((paragraph, i) => (
                <p key={i} className="text-sm leading-relaxed opacity-90">
                  {paragraph}
                </p>
              ))}
            </article>
          </div>
        )}
      </div>
    </div>
  );
}
