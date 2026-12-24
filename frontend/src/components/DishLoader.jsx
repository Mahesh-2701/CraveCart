/*
From Uiverse.io by SelfMadeSystem - https://uiverse.io/SelfMadeSystem/pretty-treefrog-77
MIT License, Copyright (c) SelfMadeSystem (SelfMadeSystem)
*/

import React, { useId } from "react";
import { motion } from "motion/react";
import "./DishLoader.css";

const GLYPHS = {
  D: { d: "M 14 10 L 32 10 A 20 22 0 0 1 32 54 L 14 54 Z", viewBox: "0 0 60 64", widthRatio: 0.94 },
  I: { d: "M 20 10 V 54", viewBox: "0 0 40 64", widthRatio: 0.56 },
  S: { d: "M 46 18 C 46 10 14 10 14 21 C 14 32 46 30 46 43 C 46 54 14 54 14 46", viewBox: "0 0 60 64", widthRatio: 0.9 },
  H: { d: "M 14 10 V 54 M 14 32 H 46 M 46 10 V 54", viewBox: "0 0 60 64", widthRatio: 0.94 },
  R: { d: "M 14 54 V 10 H 32 C 44 10 44 31 32 31 H 14 M 30 31 L 46 54", viewBox: "0 0 60 64", widthRatio: 0.94 },
  E: { d: "M 46 10 H 14 V 54 H 46 M 14 32 H 40", viewBox: "0 0 60 64", widthRatio: 0.9 },
  A: { d: "M 12 54 L 30 10 L 48 54 M 18 39 H 42", viewBox: "0 0 60 64", widthRatio: 0.94 },
  Y: { d: "M 12 10 L 30 34 L 48 10 M 30 34 V 54", viewBox: "0 0 60 64", widthRatio: 0.94 },
  N: { d: "M 14 54 V 10 L 46 54 V 10", viewBox: "0 0 60 64", widthRatio: 0.94 },
  G: { d: "M 46 20 C 42 10 14 10 14 32 C 14 54 42 56 48 42 V 33 H 32", viewBox: "0 0 60 64", widthRatio: 0.96 },
};

export default function DishLoader({
  phrase = "DISH IS READYING",
  size = 38,
  className = "",
}) {
  const uid = useId().replace(/:/g, "");
  const gradB = `crave-loader-b-${uid}`;
  const gradC = `crave-loader-c-${uid}`;
  const gradD = `crave-loader-d-${uid}`;
  const grads = [gradB, gradC, gradD];

  const words = phrase.toUpperCase().split(" ").filter(Boolean);
  let letterIdx = 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={`d-flex flex-column align-items-center justify-content-center text-center py-5 ${className}`.trim()}
      role="status"
      aria-live="polite"
      aria-label={phrase}
    >
      <svg height="0" width="0" viewBox="0 0 64 64" className="crave-uiverse-abs">
        <defs xmlns="http://www.w3.org/2000/svg">
          <linearGradient gradientUnits="userSpaceOnUse" y2="2" x2="0" y1="62" x1="0" id={gradB}>
            <stop stopColor="#FF5200" />
            <stop stopColor="#FF8A00" offset="1" />
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" y2="0" x2="0" y1="64" x1="0" id={gradC}>
            <stop stopColor="#FFC800" />
            <stop stopColor="#FF5200" offset="1" />
            <animateTransform
              repeatCount="indefinite"
              keySplines=".42,0,.58,1;.42,0,.58,1;.42,0,.58,1;.42,0,.58,1;.42,0,.58,1;.42,0,.58,1;.42,0,.58,1;.42,0,.58,1"
              keyTimes="0; 0.125; 0.25; 0.375; 0.5; 0.625; 0.75; 0.875; 1"
              dur="8s"
              values="0 32 32;-270 32 32;-270 32 32;-540 32 32;-540 32 32;-810 32 32;-810 32 32;-1080 32 32;-1080 32 32"
              type="rotate"
              attributeName="gradientTransform"
            />
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" y2="2" x2="0" y1="62" x1="0" id={gradD}>
            <stop stopColor="#FF7A33" />
            <stop stopColor="#10B981" offset="1" />
          </linearGradient>
        </defs>
      </svg>

      <div className="crave-uiverse-loader flex-wrap" style={{ gap: "14px" }}>
        {words.map((word, wIdx) => (
          <div key={`${word}-${wIdx}`} className="d-inline-flex align-items-center" style={{ gap: "2px" }}>
            {word.split("").map((ch, cIdx) => {
              const glyph = GLYPHS[ch];
              if (!glyph) return null;
              const gradId = grads[letterIdx % grads.length];
              const delay = `${(letterIdx * 0.09).toFixed(2)}s`;
              letterIdx += 1;

              return (
                <svg
                  key={`${ch}-${wIdx}-${cIdx}`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox={glyph.viewBox}
                  height={size}
                  width={Math.round(size * glyph.widthRatio)}
                  className="crave-uiverse-inline"
                >
                  <path
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    strokeWidth="7"
                    stroke={`url(#${gradId})`}
                    d={glyph.d}
                    className="crave-uiverse-dash"
                    style={{ animationDelay: delay }}
                    pathLength="360"
                  />
                </svg>
              );
            })}
          </div>
        ))}
      </div>
    </motion.div>
  );
}
