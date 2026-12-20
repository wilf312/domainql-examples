import { useId } from "react";

export function Crest() {
  return (
    <svg viewBox="-24 -24 48 48" width="38" height="38" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((a) => (
        <path
          key={a}
          transform={"rotate(" + a + ")"}
          fill="currentColor"
          d="M0 -3 C-9 -7 -10 -19 -3 -21 L0 -18 L3 -21 C10 -19 9 -7 0 -3"
        />
      ))}
      <circle r="3" fill="currentColor" />
    </svg>
  );
}

export function Sweet({
  kind,
  large = false,
}: {
  kind: string;
  large?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const color: Record<string, string[]> = {
    sakura: ["#ffe6e6", "#ef9caa", "#c16574"],
    matcha: ["#e4ebb8", "#a3ba62", "#546a30"],
    dango: ["#ffedb3", "#eea548", "#974824"],
    dora: ["#ffce77", "#d98432", "#873718"],
    mame: ["#fffefa", "#f2e9da", "#b7a396"],
    berry: ["#fff9fa", "#fee5e3", "#d29d9d"],
  };
  const [top, mid, base] = color[kind] || color.mame;
  const syrup = kind === "dango",
    cake = kind === "dora",
    leaf = kind === "sakura";
  const fill = "url(#" + id + "body)";
  return (
    <svg
      aria-hidden="true"
      viewBox={large ? "0 0 320 190" : "61 11 198 170"}
      className={large ? "art" : "sweet"}
    >
      <defs>
        <radialGradient id={id + "body"} cx=".38" cy=".23" r=".8">
          <stop stopColor={top} />
          <stop offset=".67" stopColor={mid} />
          <stop offset="1" stopColor={base} />
        </radialGradient>
        <linearGradient id={id + "leaf"} x2=".4" y2="1">
          <stop stopColor="#88944d" />
          <stop offset="1" stopColor="#364f30" />
        </linearGradient>
        <linearGradient id={id + "plate"} x2="0" y2="1">
          <stop stopColor="#fffefa" />
          <stop offset="1" stopColor="#e4d8c4" />
        </linearGradient>
      </defs>
      {large && (
        <g>
          <ellipse
            cx="163"
            cy="139"
            rx="110"
            ry="41"
            fill="#9d7043"
            opacity=".14"
          />
          <ellipse cx="160" cy="132" rx="112" ry="46" fill="#bcac95" />
          <ellipse
            cx="160"
            cy="127"
            rx="114"
            ry="46"
            fill={"url(#" + id + "plate)"}
            stroke="white"
            strokeWidth="3"
          />
          <ellipse
            cx="160"
            cy="127"
            rx="94"
            ry="34"
            fill="#f9f4e8"
            stroke="#d2bea3"
            strokeWidth="2"
          />
          <ellipse
            cx="160"
            cy="132"
            rx="76"
            ry="21"
            fill="#af805c"
            opacity=".25"
          />
        </g>
      )}
      {cake ? (
        <g transform="rotate(-9 160 100)">
          <ellipse cx="160" cy="116" rx="81" ry="34" fill={fill} />
          <ellipse cx="160" cy="103" rx="79" ry="29" fill="#632f29" />
          <ellipse cx="160" cy="88" rx="85" ry="40" fill="#f0af57" />
          <ellipse cx="160" cy="81" rx="82" ry="38" fill={fill} />
        </g>
      ) : syrup ? (
        <g transform="rotate(-24 160 100)">
          <path
            strokeWidth="7"
            stroke="#c39256"
            strokeLinecap="round"
            d="M61 97H235"
          />
          {[115, 166, 217].map((x) => (
            <g key={x}>
              <circle cx={x} cy="96" r="33" fill={fill} />
              <path
                d={"M" + (x - 18) + " 83 q10 -13 22 -9"}
                fill="none"
                stroke="#fff4c8"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
      ) : (
        <>
          <path
            fill={fill}
            d="M85 108 C85 60 118 37 161 37 C210 37 238 70 236 110 C234 158 84 158 85 108"
          />
          {kind === "mame" &&
            [
              [126, 76],
              [180, 115],
              [206, 83],
              [159, 50],
              [111, 114],
            ].map(([x, y]) => (
              <ellipse key={x} cx={x} cy={y} rx="10" ry="8" fill="#655054" />
            ))}
          {large &&
            Array.from({ length: 136 }, (_, i) => {
              const a = i * 2.4,
                r = Math.sqrt(i / 136);
              return (
                <ellipse
                  key={i}
                  cx={161 + Math.cos(a) * r * 68}
                  cy={92 + Math.sin(a) * r * 47}
                  rx={leaf ? 4 : 1.6}
                  ry={leaf ? 3 : 1.3}
                  fill={i % 4 ? "white" : base}
                  opacity=".29"
                />
              );
            })}
          {leaf && (
            <g>
              <path
                d="M65 77 Q114 120 244 67 Q232 154 153 148 Q98 148 65 77"
                fill={"url(#" + id + "leaf)"}
              />
              <path
                fill="none"
                d="M64 77 Q151 167 251 60 M128 117 L129 97 M154 121 L170 91 M187 110 L196 86 M123 115 L102 126 M154 121 L133 142 M187 111 L173 143 M214 92 L212 126"
                stroke="#c5c779"
                opacity=".7"
                strokeWidth="2"
              />
              <g transform="translate(151 51) rotate(-16) scale(1 .68)">
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse
                    key={a}
                    transform={"rotate(" + a + ")"}
                    cy="-12"
                    rx="9"
                    ry="15"
                    fill="#db647d"
                    stroke="#fb9daf"
                    strokeWidth="2"
                  />
                ))}
                <circle r="6" fill="#ffe3a7" />
              </g>
            </g>
          )}
          {kind === "berry" && (
            <g>
              <path
                fill="#df4441"
                d="M135 55 Q136 11 160 7 Q182 11 186 55 Q160 68 135 55"
              />
              {[15, 27, 39, 51].map((y) => (
                <path
                  key={y}
                  stroke="#ffdf8d"
                  strokeWidth="4"
                  strokeDasharray="2 8"
                  d={"M149 " + y + "h25"}
                />
              ))}
            </g>
          )}
          {kind === "matcha" && (
            <path d="M155 57 Q154 27 196 27 Q191 59 155 57" fill="#527a38" />
          )}
        </>
      )}
    </svg>
  );
}
