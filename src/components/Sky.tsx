// Fixed night-sky backdrop: gradients from CSS plus a deterministic field of stars.
function stars(count: number, seed: number) {
  let s = seed;
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  return Array.from({ length: count }, () => ({
    x: Math.round(rnd() * 1000) / 10, y: Math.round(rnd() * 1000) / 10,
    r: Math.round((0.35 + rnd() * rnd() * 1.5) * 100) / 100, o: Math.round((0.25 + rnd() * 0.7) * 100) / 100,
  }));
}
const GROUPS = [stars(70, 7), stars(45, 31), stars(30, 113), stars(22, 977)];

export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        {GROUPS.map((group, i) => (
          <g key={i} className={i === 0 ? undefined : `tw${i}`}>
            {group.map((st, j) => (
              <circle key={j} cx={st.x} cy={st.y} r={st.r * 0.09} fill="#fff" opacity={st.o} />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}

/** A planet as a small glowing sphere. Size follows the font size. */
export function Orb({ planet, size }: { planet: string; size?: number }) {
  return <span className={`orb ${planet}`} style={size ? { fontSize: size } : undefined} aria-hidden="true" />;
}
