export default function BrandMark({ label = 'Relay', size = 24, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="24" height="24" rx="6" fill="#0f172a" />
        <rect x="5" y="7" width="9" height="4" rx="1.5" fill="#ffffff" />
        <rect x="10" y="13" width="9" height="4" rx="1.5" fill="#38bdf8" />
      </svg>
      <span className="font-semibold tracking-[-0.02em] text-foreground">
        {label}
      </span>
    </span>
  );
}
