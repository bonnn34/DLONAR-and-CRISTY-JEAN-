'use client';

import React, { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useSiteConfig } from '@/hooks/use-site-config';
import { useCornerDecorations } from '@/hooks/use-corner-decorations';
import { CornerDecoration } from "@/components/corner-decoration"
import { parseWeddingDate } from '@/lib/wedding-date';
import { splitVenueLines } from '@/lib/utils';
import { InviteParticles } from '@/components/loader/InviteParticles';
import { TitleArt } from '@/components/title-art';
import { SceneBackdrop } from '@/components/scene-backdrop';
import { loadingScreenCssVars, normalizeLoadingScreen } from '@/lib/intro-content';
import './loading-screen.css';

interface LoadingScreenProps {
  onComplete: () => void;
  onFadeStart?: () => void;
}

const FADE_OUT_MS = 950;

const entryEase = [0.22, 1, 0.36, 1] as const;
const rollerEase = [0.16, 1, 0.3, 1] as const;
const ROLLER_TRANSITION_MS = 680;
const STATUS_LINE_HEIGHT_REM = 2.85;
const SAVE_THE_DATE_ASPECT = 637 / 108;
const COUPLE_NAME_ASPECT = 1708 / 920; // public/decoration/coupleNamenew — corrected from the image once loaded

const CORNER_DECO_CLASS =
  'block h-auto w-auto max-w-[200px] sm:max-w-[240px] md:max-w-[280px] opacity-75';

function brandMaskStyle(src: string): CSSProperties {
  return {
    ['--brand-mask-image' as string]: `url("${src}")`,
  };
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete, onFadeStart }) => {
  const siteConfig = useSiteConfig();
  const c = useMemo(() => normalizeLoadingScreen(siteConfig.loadingScreen, siteConfig.theme), [siteConfig.loadingScreen, siteConfig.theme]);
  const colorVars = loadingScreenCssVars(c, siteConfig.theme);
  const TOTAL_DURATION_MS = c.seconds * 1000;
  const messages = c.showMessages && c.messages.length > 0 ? c.messages : [];
  const MESSAGE_HOLD_MS = TOTAL_DURATION_MS / Math.max(1, messages.length);
  const cornerImages = useCornerDecorations();
  const corners = c.showCorners ? cornerImages : { topLeft: '', topRight: '', bottomLeft: '', bottomRight: '' };
  const reduceMotion = useReducedMotion();
  const [fadeOut, setFadeOut] = useState(false);
  const [progress, setProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const doneRef = useRef(false);
  const finish = useRef<() => void>(() => {});
  finish.current = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onComplete();
  };

  // Switched off in the dashboard: skip straight to the envelope
  useEffect(() => {
    if (c.show) return;
    onFadeStart?.();
    finish.current();
  }, [c.show, onFadeStart]);

  const coupleNames = `${siteConfig.couple.groomNickname} & ${siteConfig.couple.brideNickname}`;
  const venue = siteConfig.ceremony.location ?? siteConfig.wedding.venue;
  const venueLines = useMemo(() => splitVenueLines(venue), [venue]);

  const weddingDateGhost = useMemo(() => {
    const parsed = parseWeddingDate(siteConfig.ceremony.date ?? siteConfig.wedding.date);
    const wedding = new Date(`${parsed.month} ${parsed.day}, ${parsed.year}`);
    if (Number.isNaN(wedding.getTime())) {
      const monthDate = new Date(`${parsed.month} 1, ${parsed.year}`);
      const month = Number.isNaN(monthDate.getTime())
        ? '00'
        : String(monthDate.getMonth() + 1).padStart(2, '0');
      const day = String(parsed.day).padStart(2, '0');
      const year = String(parsed.year).slice(-2);
      return { month, day, year };
    }
    return {
      month: String(wedding.getMonth() + 1).padStart(2, '0'),
      day: String(wedding.getDate()).padStart(2, '0'),
      year: String(wedding.getFullYear()).slice(-2),
    };
  }, [siteConfig.ceremony.date, siteConfig.wedding.date]);

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    const startTime = Date.now();
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, (elapsed / TOTAL_DURATION_MS) * 100);
      setProgress(pct);
    }, 40);

    const messageInterval = setInterval(() => {
      setMessageIndex((current) => (messages.length ? (current + 1) % messages.length : 0));
    }, MESSAGE_HOLD_MS);

    const completeTimer = setTimeout(() => {
      setProgress(100);
      onFadeStart?.();
      setFadeOut(true);
      setTimeout(() => finish.current(), FADE_OUT_MS);
    }, TOTAL_DURATION_MS);

    return () => {
      clearTimeout(completeTimer);
      clearInterval(progressInterval);
      clearInterval(messageInterval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onComplete, onFadeStart, TOTAL_DURATION_MS, MESSAGE_HOLD_MS, messages.length]);

  if (!c.show) return null;

  return (
    <motion.div
      className="loading-screen fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden overscroll-none h-dvh max-h-dvh"
      aria-live="polite"
      aria-busy={!fadeOut}
      aria-label="Loading invitation"
      initial={false}
      animate={
        fadeOut
          ? {
              opacity: 0,
              scale: reduceMotion ? 1 : 1.035,
              filter: reduceMotion ? 'blur(0px)' : 'blur(8px)',
            }
          : {
              opacity: 1,
              scale: 1,
              filter: 'blur(0px)',
            }
      }
      transition={{
        duration: reduceMotion ? 0.2 : FADE_OUT_MS / 1000,
        ease: entryEase,
      }}
      style={{ ...colorVars, pointerEvents: fadeOut ? 'none' : 'auto' } as CSSProperties}
    >
      {/* Background: marquee photos, plain colours or a slideshow (dashboard → Loading Screen) */}
      <SceneBackdrop bg={c.backdrop} />

      {!reduceMotion && c.showParticles && (
        <div className="loading-screen__particles absolute inset-0 pointer-events-none">
          <InviteParticles count={28} palette={[
            colorVars['--loading-accent'],
            colorVars['--loading-soft'],
            colorVars['--loading-highlight'],
            colorVars['--loading-particles'],
          ]} />
        </div>
      )}

      <div className="loading-screen__glow absolute inset-0 pointer-events-none" />

      <div className="loading-screen__corner loading-screen__corner--tl pointer-events-none" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.topLeft && <CornerDecoration corner="topLeft" src={corners.topLeft} alt="" className={CORNER_DECO_CLASS} />}
      </div>
      <div className="loading-screen__corner loading-screen__corner--tr pointer-events-none" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.topRight && <CornerDecoration corner="topRight" src={corners.topRight} alt="" className={CORNER_DECO_CLASS} />}
      </div>
      <div className="loading-screen__corner loading-screen__corner--bl pointer-events-none" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.bottomLeft && <CornerDecoration corner="bottomLeft" src={corners.bottomLeft} alt="" className={CORNER_DECO_CLASS} />}
      </div>
      <div className="loading-screen__corner loading-screen__corner--br pointer-events-none" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.bottomRight && <CornerDecoration corner="bottomRight" src={corners.bottomRight} alt="" className={CORNER_DECO_CLASS} />}
      </div>

      {c.showGhostDate && (
      <div className="loading-screen__ghost-date pointer-events-none select-none" aria-hidden="true">
        <span className="loading-screen__ghost-date-part">{weddingDateGhost.month}</span>
        <span className="loading-screen__ghost-date-sep" aria-hidden="true" />
        <span className="loading-screen__ghost-date-part">{weddingDateGhost.day}</span>
        <span className="loading-screen__ghost-date-sep" aria-hidden="true" />
        <span className="loading-screen__ghost-date-part">{weddingDateGhost.year}</span>
      </div>
      )}

      {c.showMonogram && (
      <motion.div
        className="loading-screen__monogram-slot loading-screen__monogram-slot--top loading-screen__brand-mask"
        style={brandMaskStyle(siteConfig.couple.monogram)}
        initial={reduceMotion ? false : { opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: entryEase, delay: reduceMotion ? 0 : 0.2 }}
        role="img"
        aria-label="Couple monogram"
      />
      )}

      <motion.div
        className="loading-screen__content relative px-6 text-center"
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, ease: entryEase, delay: reduceMotion ? 0 : 0.12 }}
      >
        {c.saveTheDate.show && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: entryEase, delay: reduceMotion ? 0 : 0.32 }}
            className="flex w-full justify-center"
          >
            <TitleArt
              art={c.saveTheDate}
              color="var(--loading-accent)"
              label={c.saveTheDate.text || 'Save the date'}
              aspect={SAVE_THE_DATE_ASPECT}
              className="loading-screen__save-date-slot"
              textClassName="!mb-2 text-[clamp(1.9rem,8vw,2.8rem)]"
            />
          </motion.div>
        )}

        {c.names.show && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: entryEase, delay: reduceMotion ? 0 : 0.44 }}
            className="flex w-full justify-center"
          >
            <TitleArt
              art={c.names}
              color="var(--loading-accent)"
              label={coupleNames}
              aspect={COUPLE_NAME_ASPECT}
              className="loading-screen__names-slot"
              textClassName="text-[clamp(2.2rem,10vw,3.4rem)]"
            />
          </motion.div>
        )}

        {c.showVenue && venueLines.length > 0 && (
        <motion.div
          className="loading-screen__venue"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: entryEase, delay: reduceMotion ? 0 : 0.52 }}
        >
          {c.venueLabel && <span className="loading-screen__venue-label">{c.venueLabel.toUpperCase()}</span>}
          <span className="loading-screen__venue-sep" aria-hidden="true" />
          <div className="loading-screen__venue-values">
            {venueLines[0] ? (
              <span className="loading-screen__venue-value">{venueLines[0]}</span>
            ) : null}
            {venueLines.slice(1).map((line) => (
              <span key={line} className="loading-screen__venue-detail">
                {line}
              </span>
            ))}
          </div>
        </motion.div>

        )}

        {messages.length > 0 && (
        <div
          className="loading-screen__status-slot"
          aria-live="polite"
          aria-atomic="true"
        >
          <motion.div
            className="loading-screen__status-roller"
            animate={{ y: `-${messageIndex * STATUS_LINE_HEIGHT_REM}rem` }}
            transition={
              reduceMotion
                ? { duration: 0.01 }
                : { duration: ROLLER_TRANSITION_MS / 1000, ease: rollerEase }
            }
          >
            {messages.map((message, i) => (
              <p key={`${message}-${i}`} className="loading-screen__status-line">
                {message}
              </p>
            ))}
          </motion.div>
        </div>
        )}

        {c.showProgress && (
        <div className="loading-screen__track-slot">
          <div className="loading-screen__track">
            <div
              className="loading-screen__bar"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="loading-screen__progress-label" aria-hidden="true">
            {Math.round(progress)}%
          </span>
        </div>
        )}
      </motion.div>
    </motion.div>
  );
};
