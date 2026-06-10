export function Logo({ size = 36, withText = false }: { size?: number; withText?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span
        aria-label="Health Tracer logo"
        className="rounded-xl ring-1 ring-white/10 flex items-center justify-center"
        style={{
          width: size,
          height: size,
          background: "linear-gradient(135deg, var(--neon-green), var(--neon-blue))",
        }}
      >
        <svg viewBox="0 0 24 24" width={size * 0.66} height={size * 0.66} fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {/* Heart with ECG pulse + medical cross */}
          <path d="M12 21s-7-4.35-9.5-9.05C.8 8.4 3 4.5 6.7 4.5c2 0 3.3 1 5.3 3 2-2 3.3-3 5.3-3 3.7 0 5.9 3.9 4.2 7.45C19 16.65 12 21 12 21z" fill="rgba(255,255,255,0.12)" />
          <polyline points="4,13 8,13 10,9 12,17 14,11 16,13 20,13" />
        </svg>
      </span>
      {withText && (
        <div className="leading-tight">
          <div className="font-display text-base font-bold gradient-text">Health Tracer</div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Ultimate</div>
        </div>
      )}
    </div>
  );
}