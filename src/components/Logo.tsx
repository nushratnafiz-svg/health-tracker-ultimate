import logoUrl from "@/assets/logo.png";

export function Logo({ size = 36, withText = false }: { size?: number; withText?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <img
        src={logoUrl}
        alt="Health Tracer Ultimate logo"
        width={size}
        height={size}
        className="rounded-xl ring-1 ring-white/10"
        style={{ width: size, height: size }}
      />
      {withText && (
        <div className="leading-tight">
          <div className="font-display text-base font-bold gradient-text">Health Tracer</div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Ultimate</div>
        </div>
      )}
    </div>
  );
}