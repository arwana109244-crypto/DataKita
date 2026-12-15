interface DataKitaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'light';
  showWordmark?: boolean;
  className?: string;
}

export function DataKitaLogo({
  size = 'md',
  variant = 'default',
  showWordmark = true,
  className = '',
}: DataKitaLogoProps) {
  const iconSizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-11 h-11',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  const isLight = variant === 'light';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        className={`${iconSizes[size]} shrink-0`}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Outer architectural badge */}
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="9"
          fill={isLight ? 'rgba(255,255,255,0.12)' : '#0F172A'}
          stroke={isLight ? 'rgba(255,255,255,0.28)' : '#0F172A'}
          strokeWidth="1.5"
        />

        {/* Upper relational data slab (Cobalt) */}
        <rect
          x="7.5"
          y="8.5"
          width="15"
          height="6.5"
          rx="2.2"
          fill={isLight ? '#FFFFFF' : '#2563EB'}
        />

        {/* Lower relational data slab (Slate / Soft White) */}
        <rect
          x="13.5"
          y="21"
          width="15"
          height="6.5"
          rx="2.2"
          fill={isLight ? 'rgba(255,255,255,0.72)' : '#FFFFFF'}
        />

        {/* Connecting relation spine */}
        <path
          d="M15 15V18H21V21"
          stroke={isLight ? '#FBBF24' : '#F59E0B'}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Golden key node */}
        <circle
          cx="18"
          cy="18"
          r="2.6"
          fill={isLight ? '#FBBF24' : '#F59E0B'}
        />
      </svg>

      {showWordmark && (
        <span
          className={`font-display ${textSizes[size]} font-bold tracking-tight whitespace-nowrap ${
            isLight ? 'text-white' : 'text-slate-900'
          }`}
        >
          Data<span className={isLight ? 'text-amber-300' : 'text-blue-700'}>Kita</span>
        </span>
      )}
    </span>
  );
}
