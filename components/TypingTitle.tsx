'use client';

import { useEffect, useState } from 'react';

export function TypingTitle({ text }: { text: string }) {
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      setDisplayed(text);
      return;
    }

    let index = 0;
    let timeout: ReturnType<typeof setTimeout>;

    const typeNext = () => {
      index += 1;
      setDisplayed(text.slice(0, index));

      if (index >= text.length) return;

      const justTyped = text[index - 1];
      timeout = setTimeout(typeNext, justTyped === ' ' ? 220 : 90);
    };

    timeout = setTimeout(typeNext, 260);

    return () => clearTimeout(timeout);
  }, [text]);

  return (
    <span className="relative inline-block">
      <span aria-hidden="true" className="invisible">
        {text}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 whitespace-nowrap text-left"
      >
        {displayed}
        <span
          aria-hidden="true"
          className="ml-[0.06em] inline-block h-[0.68em] w-[0.045em] translate-y-[0.02em] bg-current motion-reduce:hidden"
        />
      </span>
    </span>
  );
}
