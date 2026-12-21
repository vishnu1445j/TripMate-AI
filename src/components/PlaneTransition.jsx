import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Global toggle flag for the plane transition per specification.
 * Setting this to false disables the flight transition completely.
 */
export const ENABLE_PLANE_TRANSITION = true;

/**
 * Signature Plane Page Transition:
 * Whenever the route changes:
 * 1. A saffron paper plane (about 40px) flies left-to-right on a slight upward arc.
 * 2. Behind it, an ink-coloured (#0F1F1C) panel grows from the left like a contrail covering the old page.
 * 3. Thin dashed saffron line along the flight path.
 * 4. Once covered, the route is swapped and the ink panel slides away to reveal the new page.
 * 5. Respects prefers-reduced-motion (gentle 150ms fade instead).
 * 6. Does NOT fire on initial load or on hash/anchor changes.
 * 7. When idle, pointer-events are none so it never blocks clicks.
 */
export default function PlaneTransition({ children }) {
  const location = useLocation();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'covering' | 'revealing'
  const prevPathnameRef = useRef(location.pathname);
  const isFirstMountRef = useRef(true);

  // Check prefers-reduced-motion
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    // Skip on first page load
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      prevPathnameRef.current = location.pathname;
      return;
    }

    // Skip if pathname did not change (e.g. hash or search param change)
    if (prevPathnameRef.current === location.pathname) {
      return;
    }

    prevPathnameRef.current = location.pathname;

    if (!ENABLE_PLANE_TRANSITION) return;

    if (reducedMotion) {
      // 150ms subtle fade without flight
      return;
    }

    // Start transition animation
    setIsTransitioning(true);
    setPhase('covering');

    // After 450ms, screen is covered by ink contrail
    const revealTimer = setTimeout(() => {
      setPhase('revealing');
    }, 480);

    // After total ~950ms, transition completes
    const endTimer = setTimeout(() => {
      setIsTransitioning(false);
      setPhase('idle');
    }, 960);

    return () => {
      clearTimeout(revealTimer);
      clearTimeout(endTimer);
    };
  }, [location.pathname, reducedMotion]);

  return (
    <div className="tm-transition-root" style={{ position: 'relative', width: '100%', minHeight: '100vh' }}>
      {/* Page Content wrapped in AnimatePresence */}
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 22 }
          }
          animate={{
            opacity: 1,
            y: 0,
            transition: {
              duration: reducedMotion ? 0.15 : 0.8,
              ease: [0.2, 0.7, 0.2, 1],
            },
          }}
          exit={
            reducedMotion
              ? { opacity: 0, transition: { duration: 0.15 } }
              : { opacity: 0.8, transition: { duration: 0.35 } }
          }
          style={{ width: '100%', minHeight: '100vh' }}
        >
          {children}
        </motion.div>
      </AnimatePresence>

      {/* Signature Plane Flight & Contrail Overlay */}
      {ENABLE_PLANE_TRANSITION && !reducedMotion && (
        <div
          className="plane-transition-overlay"
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            pointerEvents: isTransitioning ? 'auto' : 'none',
            overflow: 'hidden',
            visibility: isTransitioning ? 'visible' : 'hidden',
          }}
        >
          {/* Ink-coloured Contrail Curtain */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: '#0F1F1C',
              transformOrigin: phase === 'covering' ? 'left center' : 'right center',
              transform:
                phase === 'covering'
                  ? 'scaleX(1)'
                  : phase === 'revealing'
                  ? 'scaleX(0)'
                  : 'scaleX(0)',
              transition:
                phase === 'covering'
                  ? 'transform 0.46s cubic-bezier(0.4, 0, 0.2, 1)'
                  : phase === 'revealing'
                  ? 'transform 0.46s cubic-bezier(0.4, 0, 0.2, 1)'
                  : 'none',
            }}
          />

          {/* Saffron Flight Path Dotted Line (Left to Right Arc) */}
          {isTransitioning && phase === 'covering' && (
            <svg
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 2,
              }}
              viewBox="0 0 1000 600"
              preserveAspectRatio="none"
            >
              <path
                d="M -50,420 Q 400,210 1050,290"
                fill="none"
                stroke="#E8961E"
                strokeWidth="2.5"
                strokeDasharray="8 8"
                style={{ opacity: 0.85 }}
              />
            </svg>
          )}

          {/* Saffron Paper Plane (About 40px) */}
          {isTransitioning && phase === 'covering' && (
            <motion.div
              initial={{
                x: '-60px',
                y: '68vh',
                rotate: -12,
                opacity: 0,
              }}
              animate={{
                x: 'calc(100vw + 60px)',
                y: ['68vh', '34vh', '46vh'],
                rotate: [-14, -4, 8],
                opacity: [0, 1, 1, 1],
              }}
              transition={{
                duration: 0.52,
                ease: [0.25, 0.1, 0.25, 1],
              }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '42px',
                height: '42px',
                zIndex: 3,
                color: '#E8961E',
                filter: 'drop-shadow(0 4px 12px rgba(232, 150, 30, 0.5))',
              }}
            >
              {/* Crisp Saffron Paper Plane SVG */}
              <svg
                width="42"
                height="42"
                viewBox="0 0 24 24"
                fill="#E8961E"
                stroke="#B56D07"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="2 12 22 2 13 22 11 13 2 12" />
                <line x1="22" y1="2" x2="11" y2="13" stroke="#8A4E00" strokeWidth="1" />
              </svg>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
