import React from 'react';

interface BrandMarkProps {
  light?: boolean;
}

export function BrandMark({ light = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="9"
          fill={light ? '#FFFFFF' : '#102C54'}
        />
        <path
          d="M16 7.5L5.5 12.8L16 18.1L26.5 12.8L16 7.5Z"
          stroke={light ? '#102C54' : '#FFFFFF'}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M9.5 15.2V20.6C9.5 22.2 12.4 24 16 24C19.6 24 22.5 22.2 22.5 20.6V15.2"
          stroke={light ? '#2563EB' : '#FFFFFF'}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M25.5 13.5V20.5"
          stroke="#F5C542"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display text-lg font-extrabold tracking-tight ${
          light ? 'text-white' : 'text-[#102C54]'
        }`}
      >
        SANJA ACADEMY
      </span>
    </span>
  );
}

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'SANJA ACADEMY',
}: ResilientImageProps) {
  const [failed, setFailed] = React.useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#102C54] to-[#2563EB] text-white p-6 text-center ${className}`}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-[#F5C542]"
        >
          <path
            d="M16 7.5L5.5 12.8L16 18.1L26.5 12.8L16 7.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 15.2V20.6C9.5 22.2 12.4 24 16 24C19.6 24 22.5 22.2 22.5 20.6V15.2"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
        <p className="font-display text-sm font-semibold">{fallbackTitle}</p>
        <p className="text-xs text-[#F5C542] mt-1">Learn Today, Lead Tomorrow.</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
