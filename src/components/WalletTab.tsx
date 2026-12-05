import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Crown,
  Gift,
  Share2,
  ShieldAlert,
  Tag,
  Wallet,
} from 'lucide-react';
import { RECHARGE_PACKS, RechargePack, WalletTransaction } from '../data/astrologyData';
import {
  calculateDiscountedPackPrice,
  calculateRechargeTotal,
  validateCouponCode,
} from '../utils/astrologyLogic';

interface WalletTabProps {
  balanceInr: number;
  transactions: ReadonlyArray<WalletTransaction>;
  accentColor: string;
  headingFontClass: string;
  surfaceStyle: React.CSSProperties;
  mutedSurfaceStyle: React.CSSProperties;
  monthlyPlusSubscribed: boolean;
  hasUsedFirstRechargeCoupon: boolean;
  referralMinutesEarned: number;
  userName: string;
  isUnder18: boolean;
  onRecharge: (pack: RechargePack, couponApplied: { code: string; discountPercent: number } | null) => void;
  onToggleMonthlyPlus: () => void;
  onShareReferral: () => void;
  onGiftConsultation: (pack: RechargePack, recipientPhone: string) => void;
}

export function WalletTab({
  balanceInr,
  transactions,
  accentColor,
  headingFontClass,
  surfaceStyle,
  mutedSurfaceStyle,
  monthlyPlusSubscribed,
  hasUsedFirstRechargeCoupon,
  referralMinutesEarned,
  userName,
  isUnder18,
  onRecharge,
  onToggleMonthlyPlus,
  onShareReferral,
  onGiftConsultation,
}: WalletTabProps) {
  const [lastPaymentNotice, setLastPaymentNotice] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [couponResult, setCouponResult] = useState<{
    valid: boolean;
    code: string;
    discountPercent: number;
    message: string;
  } | null>(null);

  const [giftPackId, setGiftPackId] = useState<string>(RECHARGE_PACKS[1].id);
  const [giftPhone, setGiftPhone] = useState('');
  const [giftConfirmation, setGiftConfirmation] = useState<string | null>(null);
  const [referralNotice, setReferralNotice] = useState<string | null>(null);

  const inviteCode = `STARS-${userName.trim().split(' ')[0]?.toUpperCase() || 'FRIEND'}25`;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateCouponCode(couponInput, hasUsedFirstRechargeCoupon);
    setCouponResult(res);
  };

  const handlePackSelect = (pack: RechargePack) => {
    const activeCoupon =
      couponResult && couponResult.valid
        ? { code: couponResult.code, discountPercent: couponResult.discountPercent }
        : null;
    const totalCredit = calculateRechargeTotal(pack);
    const payable = activeCoupon
      ? calculateDiscountedPackPrice(pack.amountInr, activeCoupon.discountPercent)
      : pack.amountInr;

    onRecharge(pack, activeCoupon);
    setLastPaymentNotice(
      activeCoupon
        ? `Mock payment of ₹${payable} (${activeCoupon.code}) successful — ₹${totalCredit} credited.`
        : `Mock payment successful — ₹${totalCredit} credited to your wallet.`,
    );
    if (activeCoupon?.code === 'FIRST50') {
      setCouponResult(null);
      setCouponInput('');
    }
  };

  const handleShareInvite = async () => {
    const text = `Join me on Ask the Stars and unlock free chat minutes with code ${inviteCode}!`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Ask the Stars Invite', text });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Ignore share cancellation
    }
    onShareReferral();
    setReferralNotice(`Invite shared with code ${inviteCode}! (+2 sample bonus minutes logged)`);
  };

  const handleGiftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = giftPhone.trim();
    if (cleanPhone.length < 7) {
      setGiftConfirmation('Please enter a valid recipient phone number.');
      return;
    }
    const pack = RECHARGE_PACKS.find((p) => p.id === giftPackId) ?? RECHARGE_PACKS[0];
    onGiftConsultation(pack, cleanPhone);
    setGiftConfirmation(
      `Gift pack ₹${pack.amountInr} queued for ${cleanPhone} (Ref: GIFT-${Math.floor(1000 + Math.random() * 9000)}).`,
    );
    setGiftPhone('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className={`${headingFontClass} text-3xl sm:text-4xl font-bold tracking-tight`}>
          Wallet, Offers &amp; Referrals
        </h1>
        <p className="text-sm opacity-75 mt-1">
          Top up credits with sample coupons, manage Monthly Plus, share invites, or gift a reading.
        </p>
      </div>

      {isUnder18 && (
        <div
          role="alert"
          data-testid="wallet-under18-banner"
          className="rounded-2xl p-4 bg-amber-500/15 border border-amber-400/40 flex items-center gap-3 text-sm"
        >
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <p className="font-bold text-amber-200">Paid wallet features locked</p>
            <p className="text-xs opacity-90">You must be 18 or older to book paid sessions.</p>
          </div>
        </div>
      )}

      {/* Balance Card */}
      <section
        aria-label="Current wallet balance"
        style={surfaceStyle}
        className="rounded-3xl p-6 sm:p-8 flex items-center justify-between gap-4"
      >
        <div>
          <p className="text-xs font-semibold opacity-70">Available Balance</p>
          <p
            className={`${headingFontClass} text-4xl sm:text-5xl font-bold mt-1 tabular-nums`}
            style={{ color: accentColor }}
            data-testid="wallet-balance-value"
          >
            ₹{balanceInr}
          </p>
        </div>
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
          style={{
            ...mutedSurfaceStyle,
            color: accentColor,
          }}
        >
          <Wallet className="w-7 h-7" />
        </div>
      </section>

      {lastPaymentNotice && (
        <div
          role="status"
          style={{
            ...surfaceStyle,
            borderColor: '#22C55E88',
          }}
          className="rounded-2xl px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            {lastPaymentNotice}
          </span>
          <button
            type="button"
            onClick={() => setLastPaymentNotice(null)}
            className="text-xs font-semibold cursor-pointer"
            style={{ color: accentColor }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Coupon Code Input + Recharge Packs */}
      <section aria-label="Recharge packs" className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className={`${headingFontClass} text-xl font-bold`}>Recharge Packs</h2>

          <form onSubmit={handleApplyCoupon} className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Tag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
              <label htmlFor="wallet-coupon-input" className="sr-only">
                Coupon code
              </label>
              <input
                id="wallet-coupon-input"
                type="text"
                disabled={isUnder18}
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="FIRST50 or WEEKEND10"
                style={surfaceStyle}
                className="min-h-[42px] w-48 pl-9 pr-3 rounded-xl text-xs font-semibold uppercase outline-none disabled:opacity-50"
              />
            </div>
            <button
              type="submit"
              disabled={isUnder18}
              className="min-h-[42px] px-4 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: accentColor, color: '#111116' }}
            >
              Apply Coupon
            </button>
          </form>
        </div>

        {couponResult && (
          <p
            role="status"
            className={`text-xs font-semibold ${
              couponResult.valid ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {couponResult.message}
          </p>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {RECHARGE_PACKS.map((pack) => {
            const discounted =
              couponResult && couponResult.valid
                ? calculateDiscountedPackPrice(pack.amountInr, couponResult.discountPercent)
                : pack.amountInr;

            return (
              <button
                key={pack.id}
                type="button"
                disabled={isUnder18}
                onClick={() => handlePackSelect(pack)}
                style={{
                  ...surfaceStyle,
                  borderColor: pack.badgeLabel ? accentColor : surfaceStyle.borderColor,
                  borderWidth: pack.badgeLabel ? '1.5px' : '1px',
                }}
                className="rounded-2xl p-5 text-left flex flex-col justify-between gap-3 cursor-pointer hover:brightness-105 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="space-y-1">
                  {pack.badgeLabel ? (
                    <p className="text-xs font-semibold" style={{ color: accentColor }}>
                      {pack.badgeLabel}
                    </p>
                  ) : (
                    <p className="text-xs opacity-60">Instant Top-Up</p>
                  )}
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <p className="text-2xl font-bold">₹{discounted}</p>
                    {discounted < pack.amountInr && (
                      <span className="text-xs line-through opacity-55">₹{pack.amountInr}</span>
                    )}
                  </div>
                </div>
                <p className="text-xs opacity-75 tabular-nums">
                  {pack.bonusInr > 0
                    ? `+₹${pack.bonusInr} bonus · Credit ₹${calculateRechargeTotal(pack)}`
                    : `Credit ₹${pack.amountInr}`}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Monthly Plus + Refer & Earn + Gift a Consultation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Plus Subscription Card */}
        <section
          aria-label="Monthly Plus subscription"
          style={{
            ...surfaceStyle,
            borderColor: monthlyPlusSubscribed ? accentColor : surfaceStyle.borderColor,
            borderWidth: monthlyPlusSubscribed ? '1.5px' : '1px',
          }}
          className="rounded-3xl p-6 flex flex-col justify-between gap-4"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5" style={{ color: accentColor }} />
                <h2 className={`${headingFontClass} text-xl font-bold`}>Monthly Plus</h2>
              </div>
              <span className="text-xs font-bold tabular-nums" style={{ color: accentColor }}>
                ₹299/mo
              </span>
            </div>
            <ul className="text-xs opacity-85 space-y-1.5 leading-relaxed">
              <li>• 1 free consultation minute every day</li>
              <li>• Detailed Today, Tomorrow &amp; Weekly horoscope</li>
              <li>• Priority astrologer scheduling slots</li>
            </ul>
          </div>

          <button
            type="button"
            disabled={isUnder18}
            onClick={onToggleMonthlyPlus}
            className="w-full min-h-[44px] rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: monthlyPlusSubscribed ? `${accentColor}26` : accentColor,
              color: monthlyPlusSubscribed ? accentColor : '#111116',
              borderWidth: monthlyPlusSubscribed ? '1px' : '0px',
              borderStyle: 'solid',
              borderColor: accentColor,
            }}
          >
            {monthlyPlusSubscribed ? 'Subscribed (Active · Tap to Cancel)' : 'Subscribe Monthly Plus'}
          </button>
        </section>

        {/* Referral Card */}
        <section
          aria-label="Referral program"
          style={surfaceStyle}
          className="rounded-3xl p-6 flex flex-col justify-between gap-4"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Share2 className="w-5 h-5" style={{ color: accentColor }} />
                <h2 className={`${headingFontClass} text-xl font-bold`}>Refer &amp; Earn</h2>
              </div>
              <span className="text-xs font-bold tabular-nums" style={{ color: accentColor }}>
                {referralMinutesEarned} free min
              </span>
            </div>
            <p className="text-xs opacity-80 leading-relaxed">
              Invite friends with your sample referral code and earn bonus chat minutes.
            </p>
            <div style={mutedSurfaceStyle} className="rounded-xl px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-xs opacity-70">Invite Code</span>
              <span className="font-mono text-xs font-bold" style={{ color: accentColor }}>
                {inviteCode}
              </span>
            </div>
            {referralNotice && (
              <p role="status" className="text-xs font-semibold text-emerald-400">
                {referralNotice}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleShareInvite}
            className="w-full min-h-[44px] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            style={{
              backgroundColor: `${accentColor}24`,
              color: accentColor,
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: `${accentColor}48`,
            }}
          >
            <Share2 className="w-4 h-4" />
            <span>Share Invite</span>
          </button>
        </section>

        {/* Gift a Consultation Card */}
        <section
          aria-label="Gift a consultation"
          style={surfaceStyle}
          className="rounded-3xl p-6 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5" style={{ color: accentColor }} />
            <h2 className={`${headingFontClass} text-xl font-bold`}>Gift a Consultation</h2>
          </div>

          <form onSubmit={handleGiftSubmit} className="space-y-3">
            <div>
              <label htmlFor="gift-pack-select" className="block text-[11px] opacity-75 mb-1">
                Select Pack
              </label>
              <select
                id="gift-pack-select"
                disabled={isUnder18}
                value={giftPackId}
                onChange={(e) => setGiftPackId(e.target.value)}
                style={mutedSurfaceStyle}
                className="w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold outline-none cursor-pointer disabled:opacity-50"
              >
                {RECHARGE_PACKS.map((p) => (
                  <option key={p.id} value={p.id}>
                    ₹{p.amountInr} Consultation Gift
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="gift-phone-input" className="block text-[11px] opacity-75 mb-1">
                Recipient Phone Number
              </label>
              <input
                id="gift-phone-input"
                type="tel"
                disabled={isUnder18}
                value={giftPhone}
                onChange={(e) => setGiftPhone(e.target.value)}
                placeholder="+91 98111 22334"
                style={mutedSurfaceStyle}
                className="w-full min-h-[40px] px-3 rounded-xl text-xs outline-none tabular-nums disabled:opacity-50"
              />
            </div>

            {giftConfirmation && (
              <p role="status" className="text-xs font-semibold text-emerald-400 leading-snug">
                {giftConfirmation}
              </p>
            )}

            <button
              type="submit"
              disabled={isUnder18}
              className="w-full min-h-[44px] rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: accentColor, color: '#111116' }}
            >
              Send Gift Pack
            </button>
          </form>
        </section>
      </div>

      {/* Transaction History */}
      <section aria-label="Transaction history" className="space-y-3">
        <h2 className={`${headingFontClass} text-xl font-bold`}>Transaction History</h2>
        <div style={surfaceStyle} className="rounded-3xl divide-y divide-current/10">
          {transactions.map((tx) => (
            <div key={tx.id} className="px-5 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={mutedSurfaceStyle}
                >
                  {tx.isCredit ? (
                    <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4" style={{ color: accentColor }} />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{tx.title}</p>
                  <p className="text-xs opacity-70 truncate">
                    {tx.subtitle} · {tx.timestampLabel}
                  </p>
                </div>
              </div>
              <span
                className={`text-sm font-bold tabular-nums shrink-0 ${
                  tx.isCredit ? 'text-emerald-400' : ''
                }`}
              >
                {tx.isCredit ? '+' : '-'}₹{tx.amountInr}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
