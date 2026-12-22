export function PortalLogo({ inverted = false, compact = false }: { inverted?: boolean; compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 shrink-0 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill={inverted ? '#3867FF' : '#10182B'} />
        <path
          d="M16 7.5L25 12L16 16.5L7 12L16 7.5Z"
          stroke="#FFFFFF"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 14.5V20C10.5 21.8 12.96 23.25 16 23.25C19.04 23.25 21.5 21.8 21.5 20V14.5"
          stroke="#FFFFFF"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M24 13.5V19"
          stroke="#7657E8"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <span
          className={`font-display text-[15px] font-bold tracking-tight whitespace-nowrap ${
            inverted ? 'text-white' : 'text-[#10182B] dark:text-white'
          }`}
        >
          CAMPUS CONNECT
        </span>
      )}
    </div>
  );
}
