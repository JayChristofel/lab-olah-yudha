export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-button bg-primary" style={{ width: size, height: size }} aria-hidden>
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="8" height="8" rx="3" fill="var(--on-primary)" />
        <rect x="13" y="3" width="8" height="8" rx="4" fill="var(--on-primary)" fillOpacity="0.65" />
        <rect x="3" y="13" width="18" height="8" rx="4" fill="var(--on-primary)" fillOpacity="0.85" />
      </svg>
    </span>
  );
}
