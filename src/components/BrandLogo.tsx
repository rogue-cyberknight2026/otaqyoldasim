interface BrandLogoProps {
  variant?: 'icon' | 'horizontal' | 'full';
  size?: 'sm' | 'md' | 'lg';
  theme?: 'light' | 'dark';
  className?: string;
}

export function BrandMark({
  className = 'w-9 h-9',
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  const bg = inverted ? '#FFFFFF' : '#132A51';
  const primary = inverted ? '#132A51' : '#FFFFFF';

  return (
    <svg
      viewBox="0 0 48 48"
      className={`shrink-0 ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="13" fill={bg} />
      <path
        d="M8.5 24L24 11L39.5 24"
        stroke={primary}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="19.2" r="1.9" fill="#F29E16" />
      <circle cx="17.5" cy="26.2" r="3.3" fill={primary} />
      <path
        d="M12 36.6C12 33.4 14.46 31.1 17.5 31.1C20.54 31.1 23 33.4 23 36.6C23 37.48 22.28 38.2 21.4 38.2H13.6C12.72 38.2 12 37.48 12 36.6Z"
        fill={primary}
      />
      <circle cx="30.5" cy="26.2" r="3.3" fill="#F29E16" />
      <path
        d="M25 36.6C25 33.4 27.46 31.1 30.5 31.1C33.54 31.1 36 33.4 36 36.6C36 37.48 35.28 38.2 34.4 38.2H26.6C25.72 38.2 25 37.48 25 36.6Z"
        fill="#F29E16"
      />
    </svg>
  );
}

export function BrandLogo({
  variant = 'horizontal',
  size = 'md',
  theme = 'light',
  className = '',
}: BrandLogoProps) {
  const isDark = theme === 'dark';

  if (variant === 'icon') {
    const dim =
      size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';
    return <BrandMark className={`${dim} ${className}`} inverted={isDark} />;
  }

  if (variant === 'full') {
    const dim =
      size === 'sm' ? 'w-12 h-12' : size === 'lg' ? 'w-18 h-18' : 'w-15 h-15';
    const titleSize =
      size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

    return (
      <span
        className={`inline-flex flex-col items-center gap-2.5 select-none ${className}`}
      >
        <BrandMark className={dim} inverted={isDark} />
        <span className="inline-flex flex-col items-center leading-tight">
          <span
            className={`font-display ${titleSize} font-extrabold tracking-[-0.03em] whitespace-nowrap ${
              isDark ? 'text-white' : 'text-[#132A51]'
            }`}
          >
            Otaq <span className="font-semibold">Yoldaşım</span>
          </span>
          <span
            className={`text-[11px] font-medium tracking-[0.02em] mt-0.5 ${
              isDark ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            Tələbələr üçün maklersiz
          </span>
        </span>
      </span>
    );
  }

  const iconDim =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize =
    size === 'sm'
      ? 'text-[16px]'
      : size === 'lg'
        ? 'text-[22px]'
        : 'text-[18px]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <BrandMark className={iconDim} inverted={isDark} />
      <span
        className={`font-display ${textSize} font-extrabold tracking-[-0.03em] whitespace-nowrap leading-none ${
          isDark ? 'text-white' : 'text-[#132A51]'
        }`}
      >
        Otaq <span className="font-semibold">Yoldaşım</span>
      </span>
    </span>
  );
}
