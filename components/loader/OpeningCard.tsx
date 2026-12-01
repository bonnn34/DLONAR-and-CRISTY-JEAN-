'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { preload } from 'react-dom';
import { useReducedMotion } from 'motion/react';
import { useSiteConfig } from '@/hooks/use-site-config';
import { normalizeOpeningCard } from '@/lib/intro-content';
import './opening-card.css';

/**
 * Layer 1 (optional): a gate-fold card tied with a satin ribbon, shown above the LoadingScreen.
 * Tap → the bow unties, light runs down the seam, and the two halves swing open onto the loader.
 * Artwork + text: dashboard → Page Content → 1 · Opening Card (defaults in public/loading-deco).
 *
 * Choreography after the tap (ms) — keep in sync with the delays in opening-card.css:
 *   0–1200    a shimmer runs up the card
 *   150–1050  the bow is pulled apart, loops collapse into the knot, tails swing down
 *   850–1450  the knot and tails drop down the card and fade
 *   1250–1650 a line of light kindles down the seam
 *   1750–3850 the two halves swing open on their hinges, revealing the loading screen
 */

// Sparkles that drift out of the opening doors (deterministic, so SSR and client agree)
const MOTES = Array.from({ length: 22 }, (_, i) => {
  const side = i % 2 === 0 ? -1 : 1;
  return {
    y: 30 + ((i * 37) % 41),
    size: 3 + ((i * 7) % 5),
    dx: side * (16 + ((i * 13) % 34)),
    dy: -14 + ((i * 29) % 30) - (i % 3 === 0 ? 12 : 0),
    dur: 1.4 + ((i * 11) % 9) / 10,
    delay: ((i * 7) % 10) / 20,
  };
});
// The bow image is cut into these pieces (clip paths in opening-card.css), drawn back to front
const BOW_PARTS = ['loop-left', 'loop-right', 'tail-left', 'tail-right', 'knot'] as const;

// Mount the LoadingScreen behind the closed doors before they move, so it is revealed as they open
const LOADER_START_MS = 1250;
const DONE_MS = 4150;
const REDUCED_LOADER_START_MS = 0;
const REDUCED_DONE_MS = 600;

interface OpeningCardProps {
  /** Fires before the doors swing, while the card still covers the screen — mount the loader here */
  onOpenStart?: () => void;
  /** Fires once the doors are fully open; unmount the card here */
  onOpened: () => void;
}

export const OpeningCard: React.FC<OpeningCardProps> = ({ onOpenStart, onOpened }) => {
  const siteConfig = useSiteConfig();
  const c = useMemo(() => normalizeOpeningCard(siteConfig.openingCard), [siteConfig.openingCard]);
  const src = (path: string) => (path ? encodeURI(path) : '');
  const IMG = { card: src(c.images.card), bow: src(c.images.bow), band: src(c.images.band), knot: src(c.images.knot) };

  // Start fetching the artwork early so the card is never painted blank (card + bow first)
  for (const path of [IMG.card, IMG.bow, IMG.knot, IMG.band]) {
    if (!path) continue;
    preload(path, { as: 'image', ...(path !== IMG.band && { fetchPriority: 'high' as const }) });
  }

  const reduceMotion = useReducedMotion();
  const [opening, setOpening] = useState(false);
  const openingRef = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    const pending = timers.current;
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      pending.forEach(clearTimeout);
    };
  }, []);

  const open = useCallback(() => {
    if (openingRef.current) return;
    openingRef.current = true;
    setOpening(true);
    timers.current.push(
      setTimeout(() => onOpenStart?.(), reduceMotion ? REDUCED_LOADER_START_MS : LOADER_START_MS),
      setTimeout(onOpened, reduceMotion ? REDUCED_DONE_MS : DONE_MS),
    );
  }, [onOpenStart, onOpened, reduceMotion]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    }
  };

  return (
    <div
      className={`opening-card${opening ? ' is-opening' : ''}${reduceMotion ? ' is-reduced-motion' : ''}`}
      style={
        {
          '--oc-card': IMG.card ? `url("${IMG.card}")` : 'none',
          '--oc-band': IMG.band ? `url("${IMG.band}")` : 'none',
          '--oc-band-y': `${c.ribbonY}%`,
        } as React.CSSProperties
      }
    >
      <div
        className="opening-card__stage"
        role="button"
        tabIndex={0}
        aria-label="Open invitation"
        aria-disabled={opening}
        onClick={open}
        onKeyDown={onKeyDown}
      >
        <div className="opening-card__light" aria-hidden="true" />

        {/* Gate-fold card — each door shows its half of the card art */}
        <div className="opening-card__scene" aria-hidden="true">
          {(['left', 'right'] as const).map((side) => (
            <div key={side} className={`opening-card__door opening-card__door--${side}`}>
              <div className="opening-card__door-face">
                <div className="opening-card__door-art" />
                <div className="opening-card__door-shade" />
                <div className="opening-card__door-gloss" />
                <div className="opening-card__door-rim" />
              </div>
              <div className="opening-card__door-edge" />
              <div className="opening-card__door-back" />
            </div>
          ))}
        </div>

        <div className="opening-card__seam" aria-hidden="true" />
        <div className="opening-card__flare" aria-hidden="true" />
        <div className="opening-card__flood" aria-hidden="true" />
        {!reduceMotion && (
          <div className="opening-card__motes" aria-hidden="true">
            {MOTES.map((m, i) => (
              <span
                key={i}
                className="opening-card__mote"
                style={
                  {
                    '--y': `${m.y}%`,
                    '--s': `${m.size}px`,
                    '--dx': `${m.dx}cqw`,
                    '--dy': `${m.dy}cqh`,
                    '--dur': `${m.dur}s`,
                    '--delay': `${m.delay}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {/* A warm band of light runs up the card on tap */}
        <div className="opening-card__shimmer" aria-hidden="true" />

        {/* Ribbon band wrapped around the card (right half mirrored) */}
        {IMG.band && (
          <div className="opening-card__ribbon" aria-hidden="true">
            <div className="opening-card__ribbon-end opening-card__ribbon-end--left" />
            <div className="opening-card__ribbon-end opening-card__ribbon-end--right" />
          </div>
        )}

        {/* Bow, cut into pieces so it can be untied; the knot image fills gaps at rest */}
        {IMG.bow && (
          <div className="opening-card__bow" aria-hidden="true">
            {IMG.knot && (
              <div className="opening-card__seal">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={IMG.knot} alt="" draggable={false} />
              </div>
            )}
            {BOW_PARTS.map((part, i) => (
              <div key={part} className={`opening-card__bow-part opening-card__bow-part--${part}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={IMG.bow}
                  alt=""
                  className="opening-card__bow-img"
                  draggable={false}
                  {...(i === 0 && { fetchPriority: 'high' as const })}
                />
              </div>
            ))}
            <span className="opening-card__knot-glow" />
          </div>
        )}

        {c.hintText && (
          <p className="opening-card__hint" aria-hidden="true">
            {c.hintText}
          </p>
        )}
      </div>
    </div>
  );
};
