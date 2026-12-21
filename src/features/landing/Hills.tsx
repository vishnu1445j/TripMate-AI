/** Layered hills like the Aravallis at dusk. Drawn here, so there is no picture to download. */
export function Hills({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className}>
      {/* Between the text and the card, so only where there is room for it. */}
      <circle cx="732" cy="112" r="50" fill="#f2a31b" className="max-xl:hidden" />
      <path
        fill="#0a5f73"
        d="M0 236 C90 200 150 150 236 166 C330 184 372 246 470 226 C560 208 604 118 706 128 C800 138 846 224 944 216 C1040 208 1088 148 1180 156 C1282 166 1340 226 1440 204 V420 H0Z"
      />
      <path
        fill="#00414f"
        d="M0 300 C120 252 190 226 290 246 C400 268 450 318 566 296 C672 276 726 214 832 232 C930 248 984 306 1096 292 C1210 278 1300 226 1440 262 V420 H0Z"
      />
      <path
        fill="#003340"
        d="M0 356 C140 316 236 306 352 328 C478 352 560 372 690 344 C816 316 900 300 1014 324 C1140 350 1270 354 1440 322 V420 H0Z"
      />
    </svg>
  );
}
