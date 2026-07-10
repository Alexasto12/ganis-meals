// Ilustraciones SVG con estilo orgánico "dibujado a mano": trazos gruesos
// redondeados, ligeras irregularidades y colores planos de la paleta.

const INK = "#33302e";

export function BadgeBlob({
  fill,
  className,
}: {
  fill: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden>
      <path
        d="M48 8 C62 5.5 76 14 82 26 C88.5 38 88 54 80 66 C72 78.5 58 86.5 46 84 C32 81.5 17.5 74 12 60 C6.8 46.5 10 30 20 20 C28 12 38 9.8 48 8 Z"
        fill={fill}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Starburst({
  fill = "#ffc940",
  className,
}: {
  fill?: string;
  className?: string;
}) {
  const spikes = 12;
  const points: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    // Radio con jitter determinista para que parezca recortado a mano.
    const r = i % 2 === 0 ? 46 + ((i * 3) % 4) : 32 + ((i * 7) % 5);
    const angle = (Math.PI * i) / spikes;
    points.push(
      `${(50 + r * Math.sin(angle)).toFixed(1)},${(50 - r * Math.cos(angle)).toFixed(1)}`,
    );
  }
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <polygon
        points={points.join(" ")}
        fill={fill}
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FlameDoodle({
  fill,
  inner,
  className,
}: {
  fill: string;
  inner: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <path
        d="M33 4 C36 12 45 17 46.5 28 C48 39.5 42 52 33 55.5 C23.5 52.5 16.5 42 18 31 C19 24 23 20.5 25 14.5 C26.8 18 29.5 20.5 31 19.5 C30 14.5 31.2 8.5 33 4 Z"
        fill={fill}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M32.5 30 C35.5 34 37.5 37.5 36.5 42 C35.5 46.5 33 48.8 31.5 49 C28.5 48 26 44 26.8 39.5 C27.5 35.8 30.5 33 32.5 30 Z"
        fill={inner}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WelcomeDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 170" className={className} aria-hidden>
      {/* plato */}
      <ellipse
        cx="120"
        cy="118"
        rx="74"
        ry="30"
        fill="#fffdf7"
        stroke={INK}
        strokeWidth="3.5"
      />
      <ellipse
        cx="120"
        cy="114"
        rx="52"
        ry="19"
        fill="#ffe3cd"
        stroke={INK}
        strokeWidth="2.5"
      />
      {/* comida en el plato */}
      <path
        d="M96 110 C99 101 111 98 119 102 C127 96 140 100 142 108 C147 108 149 113 145 116 C134 121 104 121 95 115 C92 113 93 111 96 110 Z"
        fill="#6bbf59"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="110" cy="108" r="4.5" fill="#ff5d5d" stroke={INK} strokeWidth="2" />
      <circle cx="128" cy="107" r="4" fill="#ffc940" stroke={INK} strokeWidth="2" />
      {/* tenedor */}
      <path
        d="M38 60 C37 76 38 96 40 112 M32 60 C32 66 32 70 34 74 M44 60 C44 66 44 70 42 74 M38 60 L38 74"
        fill="none"
        stroke={INK}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* mancuerna */}
      <g transform="rotate(-14 185 55)">
        <rect x="168" y="51" width="34" height="7" rx="3.5" fill="#fffdf7" stroke={INK} strokeWidth="3" />
        <rect x="156" y="38" width="12" height="33" rx="5" fill="#ff8a3d" stroke={INK} strokeWidth="3" />
        <rect x="202" y="38" width="12" height="33" rx="5" fill="#ff8a3d" stroke={INK} strokeWidth="3" />
      </g>
      {/* llama */}
      <path
        d="M78 30 C80 35 85 38 85.6 44 C86.4 50.5 83 57 78 59 C72.8 57.3 69 51.5 69.8 45.5 C70.4 41.5 72.6 39.5 73.8 36 C74.8 38 76.2 39.3 77 38.8 C76.5 36 77 32.5 78 30 Z"
        fill="#ff8a3d"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* chispas */}
      <path d="M150 24 L154 32 M158 20 L156 29 M164 30 L157 34" stroke="#ffc940" strokeWidth="3" strokeLinecap="round" />
      <path d="M55 130 L62 134 M52 138 L60 138" stroke="#6bbf59" strokeWidth="3" strokeLinecap="round" />
      <path d="M196 112 L202 108 M198 120 L205 118" stroke="#4e7dd9" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function EmptyTodayDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 140" className={className} aria-hidden>
      {/* bol vacío */}
      <path
        d="M52 62 C50 88 68 106 100 107 C132 106 150 88 148 62 C132 66 68 66 52 62 Z"
        fill="#fffdf7"
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <ellipse cx="100" cy="62" rx="48" ry="10" fill="#ffe3cd" stroke={INK} strokeWidth="2.5" />
      {/* vapor / interrogación */}
      <path
        d="M92 44 C90 38 94 34 99 34 C104 34 107 38 105 42 C103.5 45 100 45.5 100 49"
        fill="none"
        stroke="#7a7168"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="100" cy="55" r="1.8" fill="#7a7168" />
      {/* lápiz apoyado */}
      <g transform="rotate(24 156 84)">
        <rect x="148" y="58" width="11" height="46" rx="2" fill="#ffc940" stroke={INK} strokeWidth="2.5" />
        <path d="M148 104 L153.5 116 L159 104 Z" fill="#fdf6ec" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="148" y="52" width="11" height="7" rx="2" fill="#ff5d5d" stroke={INK} strokeWidth="2.5" />
      </g>
      {/* motas */}
      <path d="M44 100 L50 103 M40 108 L47 108" stroke="#6bbf59" strokeWidth="3" strokeLinecap="round" />
      <path d="M160 40 L166 36 M162 47 L169 45" stroke="#ff8a3d" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
