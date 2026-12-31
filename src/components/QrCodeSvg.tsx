import { useMemo } from 'react';

/**
 * Generates a crisp, deterministic QR-like vector matrix locally with zero external API calls.
 * Encodes standard finder patterns, timing tracks, alignment pattern, and hash-seeded data bits
 * tied uniquely to `value`.
 */
export function QrCodeSvg({
  value,
  size = 84,
  className = '',
}: {
  value: string;
  size?: number;
  className?: string;
}) {
  const N = 25; // Version 2 QR grid size

  const matrix = useMemo(() => {
    const grid: boolean[][] = Array.from({ length: N }, () => Array(N).fill(false));
    const reserved: boolean[][] = Array.from({ length: N }, () => Array(N).fill(false));

    const drawFinder = (r0: number, c0: number) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = r0 + r;
          const cc = c0 + c;
          if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
          reserved[rr][cc] = true;
          const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[rr][cc] = inOuter && (onBorder || inCenter);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, N - 7);
    drawFinder(N - 7, 0);

    // Alignment pattern for v2
    const ar = N - 9;
    const ac = N - 9;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        reserved[ar + r][ac + c] = true;
        grid[ar + r][ac + c] = r === 0 || r === 4 || c === 0 || c === 4 || (r === 2 && c === 2);
      }
    }

    // Timing patterns
    for (let i = 8; i < N - 8; i++) {
      reserved[6][i] = true;
      grid[6][i] = i % 2 === 0;
      reserved[i][6] = true;
      grid[i][6] = i % 2 === 0;
    }

    // Deterministic pseudo-random bit stream seeded from string value
    let h1 = 2166136261 >>> 0;
    let h2 = 0x811c9dc5 >>> 0;
    for (let i = 0; i < value.length; i++) {
      const ch = value.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 16777619) >>> 0;
      h2 ^= ch + i * 31;
      h2 = Math.imul(h2, 0x01000193) >>> 0;
    }

    let seed = (h1 ^ (h2 << 1)) >>> 0;
    const nextBit = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return ((seed >>> 15) & 1) === 1;
    };

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (reserved[r][c]) continue;
        grid[r][c] = nextBit();
      }
    }

    return grid;
  }, [value]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`-2 -2 ${N + 4} ${N + 4}`}
      className={`bg-white rounded-md ${className}`}
      role="img"
      aria-label={`QR Code verifikasi ${value}`}
    >
      <rect x={-2} y={-2} width={N + 4} height={N + 4} fill="#ffffff" />
      {matrix.map((row, r) =>
        row.map((on, c) =>
          on ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0f172a" /> : null
        )
      )}
    </svg>
  );
}
