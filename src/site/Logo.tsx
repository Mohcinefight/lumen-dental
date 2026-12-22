export default function Logo({ size = 30, circle = "#1E4D3B", tooth = "#F5EFE3" }: { size?: number; circle?: string; tooth?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill={circle} />
      <path
        d="M10 13c0-3 2.5-4.5 6-3 3.5-1.5 6 0 6 3 0 4-2 9-3.2 9-1.3 0-1.3-4-2.8-4s-1.5 4-2.8 4C12 22 10 17 10 13z"
        fill={tooth}
      />
    </svg>
  );
}

export function ChatIcon({ color, size = 18, width = 2 }: { color: string; size?: number; width?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} aria-hidden="true">
      <path d="M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.4A9 9 0 1 1 21 12z" />
    </svg>
  );
}
