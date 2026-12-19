/**
 * NIYAS official monogram logo — recreated as crisp vector art.
 * Preserves the original combined lettering, metallic silver finish
 * and purple-blue gradient swoosh accents.
 */
export function NiyasMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="NIYAS logo mark">
      <defs>
        <linearGradient id="niyas-silver-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="35%" stopColor="#cbd5e1" />
          <stop offset="65%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
        <linearGradient id="niyas-swoosh-mark" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="50%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="112" height="112" rx="26" fill="#0b0f1e" />
      <rect x="4" y="4" width="112" height="112" rx="26" fill="none" stroke="url(#niyas-swoosh-mark)" strokeWidth="1.6" opacity="0.7" />
      <text
        x="60"
        y="78"
        textAnchor="middle"
        fontFamily="'Playfair Display', Georgia, serif"
        fontWeight="700"
        fontSize="52"
        fill="url(#niyas-silver-mark)"
        letterSpacing="-2"
      >
        N
      </text>
      <path d="M14 78 C 38 52, 82 52, 106 40" fill="none" stroke="url(#niyas-swoosh-mark)" strokeWidth="4" strokeLinecap="round" />
      <path d="M88 30 l2.2 5.2 5.2 2.2 -5.2 2.2 -2.2 5.2 -2.2 -5.2 -5.2 -2.2 5.2 -2.2 Z" fill="#c084fc" />
    </svg>
  );
}

export function NiyasLogo({ className = "h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 340 120" className={className} role="img" aria-label="NIYAS PDF logo">
      <defs>
        <linearGradient id="niyas-silver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="28%" stopColor="#e2e8f0" />
          <stop offset="52%" stopColor="#94a3b8" />
          <stop offset="78%" stopColor="#e8edf5" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <linearGradient id="niyas-swoosh" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#d946ef" />
          <stop offset="30%" stopColor="#a855f7" />
          <stop offset="62%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id="niyas-swoosh2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#d946ef" />
        </linearGradient>
      </defs>

      {/* Wordmark — combined elegant serif lettering */}
      <text
        x="170"
        y="82"
        textAnchor="middle"
        fontFamily="'Playfair Display', Georgia, serif"
        fontWeight="700"
        fontSize="64"
        fill="url(#niyas-silver)"
        letterSpacing="1"
      >
        NIYAS
      </text>

      {/* Upper sweeping arc */}
      <path
        d="M118 44 C 150 14, 210 6, 252 16"
        fill="none"
        stroke="url(#niyas-swoosh)"
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity="0.95"
      />
      {/* Main diagonal swoosh cutting through the lettering */}
      <path
        d="M18 84 C 70 52, 130 44, 196 50 C 250 55, 300 52, 326 46"
        fill="none"
        stroke="url(#niyas-swoosh)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Lower sweeping arc */}
      <path
        d="M96 96 C 140 112, 210 112, 258 92"
        fill="none"
        stroke="url(#niyas-swoosh2)"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.9"
      />
      {/* Sparkle accent inside the A */}
      <path
        d="M232 62 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z"
        fill="#c084fc"
      />
      {/* Light streak */}
      <line x1="262" y1="88" x2="330" y2="88" stroke="#a855f7" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}
