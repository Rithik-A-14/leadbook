export default function BrandMark({ label = 'Leadbook', size = 26, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          className="fill-[#1c2026] stroke-white/10"
          strokeWidth="1"
        />
        <path
          d="M8.5 9.5C11 9.5 13.75 10.1 16 11.4C18.25 10.1 21 9.5 23.5 9.5V22C21 22 18.25 22.6 16 23.9C13.75 22.6 11 22 8.5 22V9.5Z"
          stroke="#f4f4f2"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M16 11.4V23.9"
          stroke="#f59e0b"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-semibold tracking-[-0.02em] text-foreground">
        {label}
      </span>
    </span>
  );
}
