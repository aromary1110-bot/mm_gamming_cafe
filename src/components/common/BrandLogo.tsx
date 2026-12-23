import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  subtitle?: string;
  businessName?: string;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  subtitle,
  businessName,
  className = '',
}) => {
  const rawName = (businessName || 'MM Gaming Cafe').trim();
  const prefixMatch = rawName.match(/^([A-Z0-9]{2,3})\s+(.+)$/i);
  const monogram = prefixMatch ? prefixMatch[1].toUpperCase() : rawName.length <= 3 ? rawName.toUpperCase() : 'MM';
  const displayName = prefixMatch
    ? prefixMatch[2].trim()
    : rawName.length <= 3
    ? 'Gaming Cafe'
    : rawName;

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`.trim()}>
      <div
        className={`relative flex items-center justify-center rounded-md border border-pink-500/50 bg-[#1a0a2e] shadow-[inset_0_1.5px_0_rgba(255,122,89,0.75)] ${
          compact ? 'px-2 py-1' : 'px-2.5 py-1'
        }`}
      >
        <span
          className={`font-display font-bold italic leading-none tracking-[-0.04em] vice-logo-vi ${
            compact ? 'text-[21px]' : 'text-[26px]'
          }`}
        >
          {monogram}
        </span>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold uppercase tracking-wider text-white whitespace-nowrap ${
            compact ? 'text-base' : 'text-lg sm:text-xl'
          }`}
        >
          {displayName}
        </span>
        {subtitle && (
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-widest text-pink-300">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};
