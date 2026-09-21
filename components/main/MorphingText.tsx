"use client";

import { useCallback, useEffect, useId, useRef } from "react";

function cn(...classes: (string | undefined | null | boolean)[]): string {
  return classes.filter(Boolean).join(" ");
}

interface MorphingTextProps {
  texts: string[];
  className?: string;
  /** Seconds spent melting one word into the next. */
  morphTime?: number;
  /** Seconds each word rests fully formed before morphing again. */
  cooldownTime?: number;
}

/**
 * Both words are stacked in the same spot. During a morph the outgoing word
 * blurs/fades out while the incoming one sharpens in, and an SVG alpha
 * threshold filter turns the overlapping blur into a liquid "break apart and
 * reform" effect — so there is no gap or movement between words.
 */
const MorphingText = ({ texts, className, morphTime = 1.2, cooldownTime = 1.4 }: MorphingTextProps) => {
  const filterId = `morph-threshold-${useId().replace(/:/g, "")}`;
  const text1Ref = useRef<HTMLSpanElement>(null);
  const text2Ref = useRef<HTMLSpanElement>(null);

  const indexRef = useRef(0);
  const morphRef = useRef(0);
  const cooldownRef = useRef(0);
  const timeRef = useRef<number | null>(null);

  const setStyles = useCallback(
    (fraction: number) => {
      const current = text1Ref.current;
      const next = text2Ref.current;
      if (!current || !next) return;

      next.style.filter = `blur(${Math.min(8 / fraction - 8, 100)}px)`;
      next.style.opacity = `${Math.pow(fraction, 0.4) * 100}%`;

      const inverse = 1 - fraction;
      current.style.filter = `blur(${Math.min(8 / inverse - 8, 100)}px)`;
      current.style.opacity = `${Math.pow(inverse, 0.4) * 100}%`;

      current.textContent = texts[indexRef.current % texts.length];
      next.textContent = texts[(indexRef.current + 1) % texts.length];
    },
    [texts]
  );

  useEffect(() => {
    let frame: number;

    const settle = () => {
      morphRef.current = 0;
      const current = text1Ref.current;
      const next = text2Ref.current;
      if (!current || !next) return;
      next.style.filter = "none";
      next.style.opacity = "100%";
      current.style.filter = "none";
      current.style.opacity = "0%";
    };

    const animate = (now: number) => {
      frame = requestAnimationFrame(animate);
      const dt = timeRef.current === null ? 0 : (now - timeRef.current) / 1000;
      timeRef.current = now;

      cooldownRef.current -= dt;
      if (cooldownRef.current > 0) return;

      morphRef.current += dt;
      let fraction = morphRef.current / morphTime;
      if (fraction > 1) {
        cooldownRef.current = cooldownTime;
        fraction = 1;
      }

      setStyles(fraction);

      if (fraction === 1) {
        indexRef.current++;
        settle();
      }
    };

    // Start fully formed on the first word, then begin morphing after the cooldown.
    cooldownRef.current = cooldownTime;
    if (text2Ref.current && text1Ref.current) {
      text2Ref.current.textContent = texts[0];
      text1Ref.current.textContent = texts[texts.length - 1];
      indexRef.current = texts.length - 1;
      settle();
    }

    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      timeRef.current = null;
    };
  }, [texts, morphTime, cooldownTime, setStyles]);

  return (
    <span className={cn("relative block h-[1.2em] w-full", className)}>
      <span className="sr-only">{texts.join(" ")}</span>
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{ filter: `url(#${filterId}) blur(0.6px)` }}
      >
        <span ref={text1Ref} className="absolute inset-x-0 top-0 inline-block text-center" />
        <span ref={text2Ref} className="absolute inset-x-0 top-0 inline-block text-center" />
      </span>
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true" focusable="false">
        <defs>
          <filter id={filterId}>
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 255 -140"
            />
          </filter>
        </defs>
      </svg>
    </span>
  );
};

export default MorphingText;
