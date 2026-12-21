import React, { useEffect, useState } from 'react';

/**
 * TypewriterText Component:
 * Types out text letter-by-letter with a blinking caret.
 * Respects prefers-reduced-motion (shows full text instantly).
 */
export default function TypewriterText({
  text = '',
  speed = 22, // ms per character
  className = '',
  style = {},
  onComplete,
}) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTypingComplete, setIsTypingComplete] = useState(false);

  useEffect(() => {
    // Check prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      setDisplayedText(text);
      setIsTypingComplete(true);
      if (onComplete) onComplete();
      return;
    }

    setDisplayedText('');
    setIsTypingComplete(false);
    let index = 0;

    const interval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
        setIsTypingComplete(true);
        if (onComplete) onComplete();
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return (
    <span className={`tm-typewriter ${className}`} style={{ ...style }}>
      {displayedText}
      {!isTypingComplete && (
        <span
          className="typing-caret"
          style={{
            display: 'inline-block',
            width: '2px',
            height: '1em',
            verticalAlign: 'text-bottom',
            marginLeft: '2px',
          }}
          aria-hidden="true"
        />
      )}
    </span>
  );
}
