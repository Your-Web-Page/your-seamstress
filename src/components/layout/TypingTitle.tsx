'use client';

/** Module for typing title (components/layout/TypingTitle.tsx). */

import { useEffect, useRef } from 'react';

/** Progressive typewriter animation for hero display titles, respecting `prefers-reduced-motion`. */
export function TypingTitle({ text }: { text: string }) {
  const typedRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const typed = typedRef.current;
    if (!typed) return;

    typed.textContent = '';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    let index = 0;
    let timeout: ReturnType<typeof setTimeout>;

    const typeNext = () => {
      index += 1;
      typed.textContent = text.slice(0, index);

      if (index >= text.length) return;

      const justTyped = text[index - 1];
      timeout = setTimeout(typeNext, justTyped === ' ' ? 220 : 90);
    };

    timeout = setTimeout(typeNext, 260);

    return () => {
      clearTimeout(timeout);
      typed.textContent = text;
    };
  }, [text]);

  return (
    <span className="relative inline-block">
      <span aria-hidden="true" className="invisible">
        {text}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 whitespace-nowrap text-left motion-reduce:hidden"
      >
        <span ref={typedRef} />
        <span
          aria-hidden="true"
          className="ml-[0.06em] inline-block h-[0.68em] w-[0.045em] translate-y-[0.02em] bg-current motion-reduce:hidden"
        />
      </span>
      <span aria-hidden="true" className="hidden motion-reduce:inline">
        {text}
      </span>
    </span>
  );
}
