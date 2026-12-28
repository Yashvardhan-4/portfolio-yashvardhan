import { useId } from "react";

// The guide is the pen's route. The second path adds pressure to downstrokes.
// Separate lifts keep the loops open until the pen comes back around.
const strokes = [
  ["M61 30 C52 39 27 100 15 128", "M61 30 Q60 45 15 128 Q22 95 48 47 Q55 34 61 30", 0, 160],
  ["M9 60 C-3 50 39 21 80 21 C132 21 108 61 49 75 C117 58 107 112 43 126 C7 134 10 110 52 100",
    "M79 21 C134 19 110 62 49 75 C98 60 123 21 79 21 M52 74 C118 56 111 114 42 126 C96 112 111 63 52 74", 110, 410],
  ["M139 84 C124 69 93 120 111 122 C129 124 155 74 136 82 C125 88 142 105 162 80",
    "M139 84 C125 66 90 118 111 122 C101 116 129 76 139 84", 480, 170],
  ["M152 119 C155 108 165 88 167 79 M157 106 C178 73 186 74 183 86 Q180 101 199 88",
    "M152 119 Q153 106 167 79 Q172 82 152 119", 620, 140],
  ["M202 80 C194 99 172 140 205 111 Q216 100 229 78 C217 103 201 140 246 94",
    "M202 80 C201 92 175 127 196 118 Q174 129 202 80 M229 78 C228 91 202 125 225 114 Q204 122 229 78", 740, 172],
  ["M265 85 C254 66 219 119 236 120 C257 119 314 11 299 19 C287 22 229 164 289 98",
    "M265 85 C251 63 216 124 239 119 C225 118 259 71 265 85 M296 24 C291 39 238 132 272 112 C241 133 279 43 296 24", 898, 245],
  ["M281 107 C317 96 312 68 296 83 C271 109 278 147 362 81",
    "M296 83 C272 105 273 139 324 107 Q266 134 296 83", 1120, 166],
  ["M325 133 C264 117 128 135 66 160 C119 144 219 143 250 148", null, 1320, 292],
] as const;

export function TitleSignature() {
  const prefix = useId().replace(/:/g, "");
  return (
    <span className="signature">
      <span className="sr-only">Borude</span>
      <svg aria-hidden="true" viewBox="0 0 370 175">
        {strokes.map(([guide, pressure, delay, duration], index) => {
          const id = prefix + "-ink-" + index;
          return (
            <g key={id}>
              <mask id={id} maskUnits="userSpaceOnUse" x="-10" y="-10" width="395" height="200">
                <path d={guide} stroke="white" strokeWidth="15" strokeLinecap="round"
                  fill="none" pathLength="1" className="ink-path"
                  style={{ animationDuration: duration+"ms", animationDelay: (delay+320)+"ms" }} />
              </mask>
              <g mask={`url(#${id})`}>
                <path d={guide} stroke="currentColor" strokeWidth={index===7?1.75:2.65} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                {pressure && <path fill="currentColor" d={pressure} />}
              </g>
            </g>
          );
        })}
      </svg>
    </span>
  );
}
