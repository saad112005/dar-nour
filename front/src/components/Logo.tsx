export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 40 40" className="h-8 w-8 text-brass" aria-hidden>
        <path d="M20 3 L24.2 10.1 L32 8 L29.9 15.8 L37 20 L29.9 24.2 L32 32 L24.2 29.9 L20 37 L15.8 29.9 L8 32 L10.1 24.2 L3 20 L10.1 15.8 L8 8 L15.8 10.1 Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="20" cy="20" r="4.5" fill="currentColor" />
      </svg>
      <span className="font-serif text-2xl font-semibold tracking-wide text-cream">
        Dar <span className="text-brass">Nour</span>
      </span>
    </span>
  );
}
