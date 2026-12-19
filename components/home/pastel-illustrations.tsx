/** Cute flat 2D vector illustrations matching the Soft UI / Pastel Gamification style */

export function MochiMascotSvg({ className = "w-28 h-28" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 140" fill="none" className={className} aria-hidden="true">
      {/* Soft circle backdrop */}
      <circle cx="70" cy="72" r="56" fill="#FFFFFF" fillOpacity="0.72" />
      {/* Tiny sparkles */}
      <circle cx="28" cy="36" r="4" fill="#F2A93B" />
      <circle cx="114" cy="40" r="3" fill="#0D6153" fillOpacity="0.4" />
      <circle cx="110" cy="108" r="4.5" fill="#FCD9C5" />
      {/* Ears */}
      <path d="M40 58L44 30L64 46Z" fill="#1E2E4A" />
      <path d="M45 52L47 36L59 46Z" fill="#FCEAE2" />
      <path d="M100 58L96 30L76 46Z" fill="#1E2E4A" />
      <path d="M95 52L93 36L81 46Z" fill="#FCEAE2" />
      {/* Head / Body */}
      <ellipse cx="70" cy="78" rx="40" ry="34" fill="#FFFFFF" />
      <ellipse cx="70" cy="78" rx="40" ry="34" stroke="#1E2E4A" strokeWidth="3.5" />
      {/* Forehead stripes */}
      <path d="M62 46C64 54 64 56 64 58" stroke="#1E2E4A" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M70 45C70 53 70 57 70 59" stroke="#1E2E4A" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M78 46C76 54 76 56 76 58" stroke="#1E2E4A" strokeWidth="3.5" strokeLinecap="round" />
      {/* Big cute eyes */}
      <circle cx="53" cy="75" r="8.5" fill="#1E2E4A" />
      <circle cx="50.5" cy="72" r="3" fill="#FFFFFF" />
      <circle cx="56" cy="78" r="1.5" fill="#FFFFFF" />
      <circle cx="87" cy="75" r="8.5" fill="#1E2E4A" />
      <circle cx="84.5" cy="72" r="3" fill="#FFFFFF" />
      <circle cx="90" cy="78" r="1.5" fill="#FFFFFF" />
      {/* Blush cheeks */}
      <ellipse cx="42" cy="86" rx="7" ry="4" fill="#FCD9C5" />
      <ellipse cx="98" cy="86" rx="7" ry="4" fill="#FCD9C5" />
      {/* Cute nose & smile */}
      <path d="M67 83.5C68.5 82 71.5 82 73 83.5L70 86.5Z" fill="#E07A5F" />
      <path d="M64 89C66 92 68.5 92 70 88.5C71.5 92 74 92 76 89" stroke="#1E2E4A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      {/* Teal scarf */}
      <rect x="44" y="102" width="52" height="12" rx="6" fill="#0D6153" />
      <rect x="76" y="108" width="12" height="18" rx="6" fill="#0D6153" />
      {/* Little flashcard held */}
      <g transform="rotate(8 106 94)">
        <rect x="92" y="80" width="26" height="32" rx="6" fill="#E07A5F" />
        <rect x="97" y="88" width="16" height="3" rx="1.5" fill="#FFFFFF" />
        <rect x="97" y="94" width="11" height="3" rx="1.5" fill="#FFF5D6" />
      </g>
    </svg>
  );
}

export function StudyTreeIcon({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect width="80" height="80" rx="18" fill="#CDE9FA" />
      {/* Sun & hills */}
      <circle cx="62" cy="18" r="7" fill="#FFF5D6" />
      <path d="M0 58C18 48 38 50 56 58C66 62 74 59 80 56V80H0V58Z" fill="#9ED9A3" />
      {/* Trunk */}
      <path d="M35 66C36 56 37 46 37 38H43C43 46 44 56 45 66H35Z" fill="#C4825A" />
      <path d="M38 50L31 43" stroke="#C4825A" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M42 48L49 41" stroke="#C4825A" strokeWidth="3.5" strokeLinecap="round" />
      {/* Leaves canopy */}
      <circle cx="40" cy="27" r="15" fill="#4BA86E" />
      <circle cx="28" cy="34" r="11" fill="#5FC180" />
      <circle cx="52" cy="34" r="11" fill="#5FC180" />
      <circle cx="40" cy="31" r="12" fill="#6FD18D" />
      {/* Little blossoms */}
      <circle cx="32" cy="24" r="2.5" fill="#FFF5D6" />
      <circle cx="49" cy="28" r="2" fill="#FCEAE2" />
      <circle cx="41" cy="19" r="2" fill="#FFF5D6" />
    </svg>
  );
}

export function ReviewCardsIcon({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect width="80" height="80" rx="18" fill="#FFEBA8" />
      <circle cx="18" cy="18" r="4" fill="#FFFFFF" fillOpacity="0.8" />
      <circle cx="64" cy="20" r="3" fill="#F2A93B" />
      {/* Back coral card */}
      <g transform="rotate(-14 34 42)">
        <rect x="18" y="20" width="32" height="44" rx="7" fill="#E98676" />
      </g>
      {/* Front white/teal card */}
      <g transform="rotate(8 44 40)">
        <rect x="28" y="18" width="34" height="46" rx="8" fill="#FFFFFF" stroke="#0D6153" strokeWidth="3" />
        <rect x="35" y="29" width="20" height="4" rx="2" fill="#0D6153" />
        <rect x="35" y="37" width="14" height="3.5" rx="1.75" fill="#9ACFC5" />
        <circle cx="52" cy="52" r="5" fill="#F2A93B" />
      </g>
    </svg>
  );
}

export function AlphabetIcon({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect width="80" height="80" rx="18" fill="#F9D5C6" />
      <circle cx="18" cy="60" r="6" fill="#FFFFFF" fillOpacity="0.55" />
      <rect x="17" y="17" width="46" height="46" rx="14" fill="#FFFFFF" />
      <text
        x="40"
        y="50"
        textAnchor="middle"
        fill="#0D6153"
        fontSize="30"
        fontWeight="900"
        fontFamily="'Noto Sans JP', sans-serif"
      >
        あ
      </text>
      <circle cx="62" cy="20" r="7" fill="#E07A5F" />
      <text
        x="62"
        y="23"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="8.5"
        fontWeight="800"
      >
        A
      </text>
    </svg>
  );
}

export function NotesBoardIcon({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect width="80" height="80" rx="18" fill="#CBE4DC" />
      {/* Board card */}
      <rect x="16" y="18" width="48" height="44" rx="10" fill="#FFFFFF" />
      <rect x="23" y="27" width="12" height="10" rx="3" fill="#FFF5D6" />
      <rect x="23" y="41" width="12" height="14" rx="3" fill="#E6F3FB" />
      <rect x="39" y="27" width="18" height="16" rx="3" fill="#FCEAE2" />
      <rect x="39" y="47" width="18" height="8" rx="3" fill="#E4F1ED" />
      {/* Check badge */}
      <circle cx="60" cy="22" r="8" fill="#0D6153" />
      <path d="M56.5 22L59 24.5L63.5 19.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MochiLaptopBannerSvg({ className = "w-32 h-28" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 130" fill="none" className={className} aria-hidden="true">
      {/* Sparkles */}
      <path d="M24 30L26.5 36L32.5 38.5L26.5 41L24 47L21.5 41L15.5 38.5L21.5 36Z" fill="#4BA3C7" />
      <path d="M136 22L138 26.5L142.5 28.5L138 30.5L136 35L134 30.5L129.5 28.5L134 26.5Z" fill="#F2A93B" />
      <circle cx="38" cy="20" r="2.5" fill="#4BA3C7" />
      {/* Soft circle backdrop */}
      <circle cx="96" cy="64" r="46" fill="#FFFFFF" fillOpacity="0.45" />
      {/* Floating flashcard on left */}
      <g transform="rotate(-12 46 66)">
        <rect x="28" y="46" width="32" height="40" rx="8" fill="#FFFFFF" stroke="#E99A88" strokeWidth="3" />
        <rect x="35" y="57" width="18" height="4" rx="2" fill="#E99A88" />
        <rect x="35" y="65" width="12" height="3.5" rx="1.75" fill="#B8E3F6" />
        <rect x="35" y="73" width="15" height="3.5" rx="1.75" fill="#FFF5D6" />
      </g>
      {/* Mochi cat tail */}
      <path d="M122 98C136 96 140 82 134 74" stroke="#6B625D" strokeWidth="6" strokeLinecap="round" />
      {/* Ears */}
      <path d="M68 48L72 22L90 36Z" fill="#5D534F" />
      <path d="M72 43L74.5 28L85 37Z" fill="#FCEAE2" />
      <path d="M124 48L120 22L102 36Z" fill="#5D534F" />
      <path d="M120 43L117.5 28L107 37Z" fill="#FCEAE2" />
      {/* Head */}
      <ellipse cx="96" cy="66" rx="33" ry="28" fill="#FFFFFF" stroke="#5D534F" strokeWidth="3" />
      {/* Forehead stripes */}
      <path d="M88 40L88 49" stroke="#5D534F" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M96 39L96 50" stroke="#5D534F" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M104 40L104 49" stroke="#5D534F" strokeWidth="3.2" strokeLinecap="round" />
      {/* Big expressive eyes */}
      <circle cx="82" cy="64" r="7.5" fill="#1E2E4A" />
      <circle cx="79.5" cy="61.5" r="2.6" fill="#FFFFFF" />
      <circle cx="110" cy="64" r="7.5" fill="#1E2E4A" />
      <circle cx="107.5" cy="61.5" r="2.6" fill="#FFFFFF" />
      {/* Blush */}
      <ellipse cx="72" cy="73" rx="5.5" ry="3" fill="#FCD9C5" />
      <ellipse cx="120" cy="73" rx="5.5" ry="3" fill="#FCD9C5" />
      {/* Mouth */}
      <path d="M93.5 72C95 70.8 97 70.8 98.5 72L96 74.5Z" fill="#E07A5F" />
      <path d="M91 77C93 79.5 95 79.5 96 76.5C97 79.5 99 79.5 101 77" stroke="#5D534F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* Body & little paws */}
      <ellipse cx="96" cy="96" rx="22" ry="12" fill="#FFFFFF" stroke="#5D534F" strokeWidth="2.5" />
      {/* Desk */}
      <rect x="44" y="106" width="104" height="9" rx="4.5" fill="#89B8F0" />
      {/* Keyboard / tiny laptop base */}
      <rect x="74" y="99" width="44" height="8" rx="3" fill="#5D87C7" />
      <rect x="79" y="101.5" width="7" height="3" rx="1" fill="#FFFFFF" />
      <rect x="89" y="101.5" width="7" height="3" rx="1" fill="#FFFFFF" />
      <rect x="99" y="101.5" width="7" height="3" rx="1" fill="#FFFFFF" />
      <rect x="109" y="101.5" width="4" height="3" rx="1" fill="#FFFFFF" />
    </svg>
  );
}
