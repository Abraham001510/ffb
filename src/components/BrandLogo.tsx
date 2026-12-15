interface BrandLogoProps {
  variant?: 'navbar' | 'stacked';
  darkSurface?: boolean;
}

export function BrandLogo({ variant = 'navbar', darkSurface = false }: BrandLogoProps) {
  const emblem = (
    <svg
      width={variant === 'stacked' ? 44 : 32}
      height={variant === 'stacked' ? 44 : 32}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        width="44"
        height="44"
        rx="10"
        fill={darkSurface ? '#15345C' : '#0B1F3A'}
      />
      <path
        d="M11 31V15.5C11 14.1193 12.1193 13 13.5 13H22.5"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M11 22H19.5"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M21 31V19L27.5 12.5L34 19"
        stroke="#E5B84B"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M27.5 13V31"
        stroke="#E5B84B"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M18 31H34"
        stroke="#94A3B8"
        strokeOpacity="0.45"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );

  if (variant === 'stacked') {
    return (
      <div className="inline-flex flex-col items-start gap-1.5">
        <div className="flex items-center gap-3">
          {emblem}
          <span
            className={`text-2xl font-bold tracking-tight ${
              darkSurface ? 'text-white' : 'text-[#0B1F3A]'
            }`}
          >
            FFB
          </span>
        </div>
        <span
          className={`text-sm font-medium tracking-tight ${
            darkSurface ? 'text-slate-200' : 'text-slate-700'
          }`}
        >
          Foyinshola Future Builders
        </span>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      {emblem}
      <span
        className={`text-base font-bold tracking-tight whitespace-nowrap shrink-0 ${
          darkSurface ? 'text-white' : 'text-[#0B1F3A]'
        }`}
      >
        Foyinshola Future Builders
      </span>
    </span>
  );
}
