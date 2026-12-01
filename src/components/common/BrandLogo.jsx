export default function BrandLogo({ size = 'md', showText = true, className = '' }) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-9 h-9',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <img
        src="/favicon.svg"
        alt=""
        aria-hidden="true"
        className={`${iconSizes[size] || iconSizes.md} rounded-lg shrink-0 select-none`}
      />
      {showText && (
        <span
          className={`font-display ${textSizes[size] || textSizes.md} font-bold tracking-tight text-[#101828] dark:text-white whitespace-nowrap`}
        >
          RentEase
        </span>
      )}
    </span>
  );
}
