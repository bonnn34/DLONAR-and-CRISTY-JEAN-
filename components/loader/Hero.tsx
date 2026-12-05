'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Transition,
  type Variants,
} from 'motion/react';
import { useSiteConfig } from '@/hooks/use-site-config';
import { useCornerDecorations } from '@/hooks/use-corner-decorations';
import { CornerDecoration } from "@/components/corner-decoration"
import { parseWeddingDate } from '@/lib/wedding-date';
import { InviteParticles } from '@/components/loader/InviteParticles';
import { TitleArt } from '@/components/title-art';
import { SceneBackdrop } from '@/components/scene-backdrop';
import { EnvelopeFront, FlapInner, FlapOuter, StampedMonogram, WaxSeal, envPalette } from '@/components/loader/envelope-art';
import { envelopeCssVars, normalizeEnvelope, safeColor, SPEED_FACTOR } from '@/lib/intro-content';
import './envelope-invite.css';

interface HeroProps {
  onOpen: () => void;
  onTransitionStart?: () => void;
  visible: boolean;
  enterFromLoading?: boolean;
}

const PHOTO_SIDES = ['left', 'center', 'right'] as const;

const CORNER_DECO_CLASS =
  'block h-auto w-auto max-w-[200px] sm:max-w-[245px] md:max-w-[280px] opacity-75';


const photoInteractEase: Transition = { duration: 0.38, ease: [0.22, 1, 0.36, 1] };
const focusLiftEase: Transition = { duration: 1.15, ease: [0.22, 1, 0.36, 1] };
const revealEntryEase: Transition = { duration: 0.9, ease: [0.22, 1, 0.36, 1] };
const buttonEntryEase: Transition = { duration: 0.95, ease: [0.16, 1, 0.3, 1] };

type PhotoSide = 'left' | 'center' | 'right';

type EnvelopePhase =
  | 'idle'
  | 'seal-press'
  | 'seal-break'
  | 'flap-open'
  | 'rising'
  | 'photos'
  | 'revealed'
  | 'cta';

function getFocusLiftPhase(phase: EnvelopePhase): 'idle' | 'opening' | 'photos' | 'revealed' | 'cta' {
  if (phase === 'idle') return 'idle';
  if (
    phase === 'seal-press' ||
    phase === 'seal-break' ||
    phase === 'flap-open' ||
    phase === 'rising'
  ) {
    return 'opening';
  }
  if (phase === 'photos') return 'photos';
  if (phase === 'revealed') return 'revealed';
  return 'cta';
}

// photos pop out of the envelope: rise from inside the pocket, overshoot a touch, then settle and fan out
const photoEmergenceEase: Transition = { duration: 1.5, ease: [0.2, 0.9, 0.3, 1], times: [0, 0.48, 0.78, 1] };
const letterEmergenceEase: Transition = { duration: 1.7, ease: [0.08, 1, 0.2, 1] };
const flapEase: Transition = { duration: 0.75, ease: [0.65, 0, 0.35, 1] };
const envelopeEase: Transition = { duration: 0.85, ease: [0.22, 1, 0.36, 1] };
const inviteEnterEase: Transition = { duration: 1.15, ease: [0.22, 1, 0.36, 1], delay: 0.06 };
/*
  Hand-over to the hero ("View the Invitation") — soft and unhurried:
    0–0.6s    photos and envelope fade away; a faint warm glow rests on the letter
    0.35–2.05s a circle with a feathered (soft) edge opens slowly from the letter onto the hero,
              which settles from a light zoom (app/page.tsx)
*/
const IRIS_DELAY = 0.35;
const IRIS_DURATION = 1.7;
const IRIS_EASE = [0.45, 0, 0.2, 1] as const;
/** width of the soft edge of the opening, px */
const IRIS_FEATHER = 140;
const INVITE_EXIT_MS = 2150;

export const Hero: React.FC<HeroProps> = ({
  onOpen,
  onTransitionStart,
  visible,
  enterFromLoading = false,
}) => {
  const siteConfig = useSiteConfig();
  const c = useMemo(() => normalizeEnvelope(siteConfig.envelope), [siteConfig.envelope]);
  const speed = SPEED_FACTOR[c.speed];
  const realistic = c.look === 'realistic';
  const palette = useMemo(() => envPalette(safeColor(c.envelopeColor, '#E76A32')), [c.envelopeColor]);
  const shownPhotos = c.photos.layout === 'none' ? [] : c.photos.images.slice(0, c.photos.layout === 'two' ? 2 : 3);
  // what is actually shown (e.g. "three" with only 2 photos uploaded behaves like "two")
  const photoLayout: 'three' | 'two' | 'none' = shownPhotos.length >= 3 ? 'three' : shownPhotos.length === 2 ? 'two' : 'none';
  const cornerImages = useCornerDecorations();
  const corners = c.showCorners ? cornerImages : { topLeft: '', topRight: '', bottomLeft: '', bottomRight: '' };
  const reduceMotion = useReducedMotion();
  const openedRef = useRef(false);
  const enterBtnRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<EnvelopePhase>('idle');
  const [liveMessage, setLiveMessage] = useState('');
  const [liftedPhoto, setLiftedPhoto] = useState<PhotoSide | null>(null);
  const [isExiting, setIsExiting] = useState(false);
  const letterRef = useRef<HTMLDivElement>(null);
  /** Centre of the letter on screen + how far the circle must open, captured on "View the Invitation" */
  const [iris, setIris] = useState<{ x: number; y: number; max: number } | null>(null);
  const irisR = useMotionValue(0);
  const irisX = useMotionValue(0);
  const irisY = useMotionValue(0);
  const irisEdge = useTransform(irisR, (v) => v + IRIS_FEATHER);
  // hole in this screen: transparent inside the circle, the envelope scene outside it
  const irisMask = useMotionTemplate`radial-gradient(circle at ${irisX}px ${irisY}px, transparent ${irisR}px, #000 ${irisEdge}px)`;


  const coupleNames = `${siteConfig.couple.groomNickname} & ${siteConfig.couple.brideNickname}`;

  const letterDateNumeric = useMemo(() => {
    const parsed = parseWeddingDate(siteConfig.ceremony.date ?? siteConfig.wedding.date);
    const wedding = new Date(`${parsed.month} ${parsed.day}, ${parsed.year}`);
    if (Number.isNaN(wedding.getTime())) {
      const monthDate = new Date(`${parsed.month} 1, ${parsed.year}`);
      const month = Number.isNaN(monthDate.getTime())
        ? '00'
        : String(monthDate.getMonth() + 1).padStart(2, '0');
      const day = String(parsed.day).padStart(2, '0');
      const year = String(parsed.year).slice(-2);
      return `${month} | ${day} | ${year}`;
    }
    const month = String(wedding.getMonth() + 1).padStart(2, '0');
    const day = String(wedding.getDate()).padStart(2, '0');
    const year = String(wedding.getFullYear()).slice(-2);
    return `${month} | ${day} | ${year}`;
  }, [siteConfig.ceremony.date, siteConfig.wedding.date]);

  const weddingDateGhost = useMemo(() => {
    const [month, day, year] = letterDateNumeric.split(' | ');
    return { month, day, year };
  }, [letterDateNumeric]);

  const daysToGo = useMemo(() => {
    const parsed = parseWeddingDate(siteConfig.wedding.date);
    const wedding = new Date(`${parsed.month} ${parsed.day}, ${parsed.year}`);
    if (Number.isNaN(wedding.getTime())) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    wedding.setHours(0, 0, 0, 0);

    const diff = Math.ceil((wedding.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  }, [siteConfig.wedding.date]);

  const daysToGoLabel =
    daysToGo === null || !c.showDaysToGo || !c.daysToGo.trim()
      ? null
      : daysToGo === 1
        ? c.daysToGo.replace(/\{days\}/gi, '1').replace(/\bdays\b/i, 'day')
        : c.daysToGo.replace(/\{days\}/gi, String(daysToGo));

  const flapIsOpen =
    phase === 'flap-open' ||
    phase === 'rising' ||
    phase === 'photos' ||
    phase === 'revealed' ||
    phase === 'cta';

  const contentsVisible =
    phase === 'rising' ||
    phase === 'photos' ||
    phase === 'revealed' ||
    phase === 'cta';

  const sealGone =
    phase === 'seal-break' ||
    phase === 'flap-open' ||
    phase === 'rising' ||
    phase === 'photos' ||
    phase === 'revealed' ||
    phase === 'cta';

  useEffect(() => {
    setMounted(true);
  }, []);

  // Switched off in the dashboard: go straight to the invitation
  const skippedRef = useRef(false);
  useEffect(() => {
    if (c.show || !visible || skippedRef.current) return;
    skippedRef.current = true;
    onTransitionStart?.();
    onOpen();
  }, [c.show, visible, onOpen, onTransitionStart]);

  useEffect(() => {
    if (!visible) {
      openedRef.current = false;
      setPhase('idle');
      setLiveMessage('');
      setLiftedPhoto(null);
      setIsExiting(false);
    }
  }, [visible]);

  useEffect(() => {
    if (!visible || isExiting) {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      return;
    }

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [visible, isExiting]);

  useEffect(() => {
    if (phase === 'cta') {
      enterBtnRef.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  useEffect(() => {
    if (
      phase === 'idle' ||
      phase === 'seal-press' ||
      phase === 'seal-break' ||
      phase === 'flap-open' ||
      phase === 'rising'
    ) {
      setLiftedPhoto(null);
    }
  }, [phase]);

  const toggleLiftedPhoto = useCallback((side: PhotoSide) => {
    setLiftedPhoto((current) => (current === side ? null : side));
  }, []);

  const handleEnterInvitation = useCallback(async () => {
    if (isExiting || phase !== 'cta') return;

    const box = letterRef.current?.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const x = box && box.width > 0 ? box.left + box.width / 2 : vw / 2;
    const y = box && box.width > 0 ? box.top + box.height / 2 : vh * 0.4;
    // far enough to clear the furthest corner
    const max = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) + 40;
    irisX.set(x);
    irisY.set(y);
    // start with the soft edge just reaching the centre, end with it past the furthest corner
    irisR.set(-IRIS_FEATHER);
    setIris({ x, y, max });
    if (!reduceMotion) {
      void animate(irisR, max, { duration: IRIS_DURATION, delay: IRIS_DELAY, ease: IRIS_EASE });
    }
    setIsExiting(true);
    setLiveMessage('Opening your invitation.');
    onTransitionStart?.();

    if (reduceMotion) {
      onOpen();
      return;
    }

    await wait(INVITE_EXIT_MS);
    onOpen();
  }, [isExiting, onOpen, onTransitionStart, phase, reduceMotion, irisR, irisX, irisY]);

  const runOpenSequence = useCallback(async () => {
    if (reduceMotion) {
      setPhase('cta');
      setLiveMessage('Invitation opened.');
      return;
    }

    setLiveMessage('Pressing seal.');
    setPhase('seal-press');
    await wait(120 * speed);

    setLiveMessage('Breaking seal.');
    setPhase('seal-break');
    await wait(220 * speed);

    setLiveMessage('Opening envelope.');
    setPhase('flap-open');
    await wait(300 * speed);

    setLiveMessage('Invitation rising.');
    setPhase('rising');
    await wait(1300 * speed);

    setLiveMessage('Photos revealing.');
    setPhase('photos');
    await wait(2100 * speed);

    setPhase('revealed');
    await wait(300 * speed);

    setPhase('cta');
    setLiveMessage('Invitation ready.');
  }, [reduceMotion, speed]);

  const handleSealClick = useCallback(
    (e: React.MouseEvent | React.KeyboardEvent) => {
      e.stopPropagation();
      if (openedRef.current || phase !== 'idle') return;
      openedRef.current = true;
      void runOpenSequence();
    },
    [phase, runOpenSequence]
  );

  /* Keep envelope tilt on Y only — parent rotateX breaks the flap hinge in 3D */
  const envelopeVariants: Variants = realistic
    ? {
        // the drawn flap is a sibling of the body: keep the body still so flap and body stay joined at the hinge
        idle: { rotateX: 0, rotateY: 0, scale: 1, y: 0 },
        press: { rotateX: 0, rotateY: 0, scale: 1, y: 0 },
        opening: { rotateX: 0, rotateY: 0, scale: 1, y: 0 },
        open: { rotateX: 0, rotateY: 0, scale: 1, y: 0 },
      }
    : {
        idle: { rotateX: 0, rotateY: -2, scale: 1, y: 0 },
        press: { rotateX: 0, rotateY: -2, scale: 0.988, y: 1 },
        opening: { rotateX: 0, rotateY: 0, scale: 1.012, y: 3 },
        open: { rotateX: 0, rotateY: 0, scale: 1, y: 6 },
      };

  /* Match reference sample: single flap, rotateX(180deg) positive, origin top center */
  const flapVariants: Variants = {
    closed: { rotateX: 0 },
    open: { rotateX: 180 },
  };

  const sealVariants: Variants = {
    idle: { scale: 1, opacity: 1, rotate: 0, y: 0 },
    press: { scale: 0.92, opacity: 1, rotate: 0, y: 2 },
    break: { scale: 0.12, opacity: 0, rotate: 28, y: -6 },
  };

  /*
    Letter emerges like the polaroids — anchored at the pocket floor,
    slides upward through the lip. Positive y = inside; negative y = above pocket.
  */
  /*
    How far the letter is drawn out depends on the photos, so its bottom always stays tucked in the envelope:
      3 photos → a little higher (its text sits at the top, above the fanned photos)
      2 photos → centred, photos beside it
      none     → a wider letter on its own
  */
  // 2 photos: the letter's bottom sits below the bottom flap's point (≈51% up the envelope), so no liner shows under it
  const letterRise = photoLayout === 'three' ? '-56%' : photoLayout === 'two' ? '-27%' : '-66%';
  const letterVariants: Variants = {
    hidden: { y: '6%', scale: 0.86, opacity: 1, rotate: -0.5 },
    rising: { y: letterRise, scale: 1, opacity: 1, rotate: 0 },
    out: { y: letterRise, scale: 1, opacity: 1, rotate: 0 },
    // stays put — the paper portal (above) grows out of it
    exitPortal: { y: letterRise, scale: 1, opacity: 1, rotate: 0 },
  };

  /*
    Photos stay anchored at the card bottom (y ≥ 0) so nothing slips below the edge.
    They rise upward and fan out from behind the letter.
  */
  /*
    Polaroids: bottoms stay inside the envelope.
      3 photos → smaller and lower, fanned in front of the letter's lower half
      2 photos → pushed out to the sides of the letter (left and right), not over it
  */
  const photoVariants = (side: PhotoSide): Variants => {
    const dir = side === 'left' ? -1 : side === 'right' ? 1 : 0;
    const two = photoLayout === 'two';
    const x = (v: number) => `${dir * v}%`;
    // 2 photos: tucked in at the letter's sides, inside the envelope's width
    const ex = two ? 5 : 8; // how far out from its slot
    const rot = two ? 5 : side === 'center' ? 1 : 6;
    const y = two ? -22 : side === 'center' ? -26 : -30;
    const sc = two ? 1 : 0.9;
    const r = dir * rot || rot;
    return {
      // below the photo band's bottom edge = clipped away, behind the front of the envelope
      hidden: { y: '105%', x: x(0), rotate: 0, scale: sc * 0.94, opacity: 1, zIndex: 18 },
      // entrance: straight up out of the pocket, a small overshoot, then fan out and tilt into place
      // dramatic entrance: shoots up past its place, swells and swings past its tilt, dips, then settles
      pop: {
        y: ['105%', `${y - 24}%`, `${y + 3}%`, `${y}%`],
        x: [x(0), x(ex * 0.55), x(ex * 1.08), x(ex)],
        rotate: [0, r * 1.6 + (dir === 0 ? -4 : 0), r * 0.8, r],
        scale: [sc * 0.88, sc * 1.12, sc * 0.98, sc],
        opacity: 1,
        zIndex: side === 'center' ? 19 : 18,
      },
      emerge: { y: `${y}%`, x: x(ex), rotate: dir * rot || rot, scale: sc, opacity: 1, zIndex: side === 'center' ? 19 : 18 },
      hover: { y: `${y - 6}%`, x: x(ex), rotate: (dir * rot || rot) + dir, scale: sc * 1.04, opacity: 1, zIndex: 24 },
      press: { y: `${y - 3}%`, x: x(ex), rotate: dir * rot || rot, scale: sc * 1.02, opacity: 1, zIndex: 22 },
      lifted: { y: `${y - 14}%`, x: x(ex), rotate: (dir * rot || rot) + dir, scale: sc * 1.06, opacity: 1, zIndex: 28 },
      exit: { y: side === 'center' ? '-108%' : '-18%', x: x(108), rotate: dir * 24 || 10, scale: 0.68, opacity: 0, zIndex: 10 },
    };
  };
  const photoLeftVariants = photoVariants('left');
  const photoCenterVariants = photoVariants('center');
  const photoRightVariants = photoVariants('right');

  const revealCopyContainerVariants: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.16, delayChildren: 0.1 },
    },
    exit: {
      transition: { staggerChildren: 0.05, staggerDirection: -1 },
    },
  };

  const revealCopyItemVariants: Variants = {
    hidden: { opacity: 0, y: 22, filter: 'blur(4px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: revealEntryEase,
    },
    exit: {
      opacity: 0,
      y: 28,
      filter: 'blur(6px)',
      transition: { duration: 0.35, ease: [0.4, 0, 1, 1] },
    },
  };

  const buttonRevealVariants: Variants = {
    hidden: { opacity: 0, y: 28, x: '-50%', scale: 0.92, filter: 'blur(6px)' },
    visible: {
      opacity: 1,
      y: 0,
      x: '-50%',
      scale: 1,
      filter: 'blur(0px)',
      transition: buttonEntryEase,
    },
    exit: {
      opacity: 0,
      y: 36,
      x: '-50%',
      scale: 0.9,
      filter: 'blur(6px)',
      transition: { duration: 0.36, ease: [0.4, 0, 1, 1] },
    },
  };

  const focusLiftVariants: Variants = {
    idle: { y: 'clamp(3.75rem, 9dvh, 5.25rem)' },
    opening: { y: 'clamp(2.85rem, 6.5dvh, 4rem)' },
    photos: { y: 'clamp(2.85rem, 6.5dvh, 4rem)' },
    // sits a little lower once open, so the drawn-out letter has room above it
    revealed: { y: 'clamp(2.6rem, 6.25dvh, 3.75rem)' },
    cta: { y: 'clamp(2.1rem, 5dvh, 3rem)' },
  };

  const daysToGoVariants: Variants = {
    hidden: { opacity: 0, y: 18, filter: 'blur(4px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: { ...revealEntryEase, delay: 0.05 },
    },
    exit: { opacity: 0, y: -12, scale: 0.94, filter: 'blur(4px)' },
  };

  if (!mounted || !c.show) return null;

  const letterState =
    phase === 'idle' ||
    phase === 'seal-press' ||
    phase === 'seal-break' ||
    phase === 'flap-open'
      ? 'hidden'
      : phase === 'rising'
        ? 'rising'
        : 'out';

  const photoState =
    phase === 'idle' ||
    phase === 'seal-press' ||
    phase === 'seal-break' ||
    phase === 'flap-open' ||
    phase === 'rising'
      ? 'hidden'
      : 'emerge';

  const photosInteractive = photoState === 'emerge';

  const envelopeState =
    phase === 'idle'
      ? 'idle'
      : phase === 'seal-press' || phase === 'seal-break' || phase === 'flap-open'
        ? 'press'
        : phase === 'rising'
          ? 'opening'
          : 'open';

  const sealState =
    phase === 'idle' ? 'idle' : phase === 'seal-press' ? 'press' : 'break';

  return (
    <>
    <motion.div
      className={`env-invite-screen env-invite-screen--photos-${photoLayout} ${realistic ? 'env-invite-screen--realistic' : ''} ${visible ? '' : 'is-hidden'}`}
      data-phase={isExiting ? 'exiting' : phase}
      aria-hidden={!visible}
      initial={
        enterFromLoading && !reduceMotion
          ? { opacity: 0, scale: 1.04, y: 12, filter: 'blur(10px)' }
          : false
      }
      animate={
        isExiting
          ? { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }
          : {
              opacity: 1,
              scale: 1,
              y: 0,
              filter: 'blur(0px)',
            }
      }
      transition={
        isExiting ? { duration: 0.01 } : enterFromLoading ? inviteEnterEase : { duration: 0.01 }
      }
      style={{
        pointerEvents: isExiting ? 'none' : undefined,
        transformOrigin: '50% 38%',
        ...(isExiting && iris && !reduceMotion ? { WebkitMaskImage: irisMask, maskImage: irisMask } : {}),
        ...(envelopeCssVars(c, siteConfig.couple.monogram) as CSSProperties),
        ['--env-seal-monogram' as string]: safeColor(c.seal.monogramColor, '#5B1F2E'),
        ['--env-seal-monogram-image' as string]: `url("${siteConfig.couple.monogram.replace(/"/g, '%22')}")`,
      }}
    >
      {/* Background: marquee photos, plain colours or a slideshow (dashboard → Envelope) */}
      <SceneBackdrop bg={c.backdrop} />

      {!reduceMotion && c.showParticles && (
        <div className="env-invite-particles pointer-events-none" aria-hidden="true">
          <InviteParticles count={28} />
        </div>
      )}

      <div className="env-invite-bg-glow pointer-events-none" aria-hidden="true" />

      <div className="env-invite-corner env-invite-corner--tl pointer-events-none" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.topLeft && <CornerDecoration corner="topLeft" src={corners.topLeft} alt="" className={CORNER_DECO_CLASS} />}
      </div>
      <div className="env-invite-corner env-invite-corner--tr pointer-events-none" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.topRight && <CornerDecoration corner="topRight" src={corners.topRight} alt="" className={CORNER_DECO_CLASS} />}
      </div>
      <div className="env-invite-corner env-invite-corner--bl pointer-events-none" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.bottomLeft && <CornerDecoration corner="bottomLeft" src={corners.bottomLeft} alt="" className={CORNER_DECO_CLASS} />}
      </div>
      <div className="env-invite-corner env-invite-corner--br pointer-events-none" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.bottomRight && <CornerDecoration corner="bottomRight" src={corners.bottomRight} alt="" className={CORNER_DECO_CLASS} />}
      </div>

      {c.showGhostDate && (
      <div className="env-invite-ghost-date pointer-events-none select-none" aria-hidden="true">
        <span className="env-invite-ghost-date-part">{weddingDateGhost.month}</span>
        <span className="env-invite-ghost-date-sep" aria-hidden="true" />
        <span className="env-invite-ghost-date-part">{weddingDateGhost.day}</span>
        <span className="env-invite-ghost-date-sep" aria-hidden="true" />
        <span className="env-invite-ghost-date-part">{weddingDateGhost.year}</span>
      </div>
      )}

      <p className="env-invite-live" aria-live="polite">
        {liveMessage}
      </p>

      <div className="env-invite-stage">
        <div className="env-invite-cluster">
          <motion.div
            className="env-invite-focus"
            variants={focusLiftVariants}
            initial="idle"
            animate={getFocusLiftPhase(phase)}
            transition={reduceMotion ? { duration: 0.01 } : focusLiftEase}
          >
          <motion.div
            className="env-invite-scene"
            animate={
              { opacity: 1, scale: 1, filter: 'blur(0px)' }
            }
            transition={
              isExiting
                ? { duration: 1.05, delay: 0.62, ease: [0.4, 0, 0.2, 1] }
                : { duration: 0.01 }
            }
          >
          <div className="env-invite-ground-shadow" aria-hidden="true" />
          <div className="env-invite-ground-contact" aria-hidden="true" />

          <div className="env-invite-envelope">
            {/* Flap behind body when open — rendered first in paint order */}
            <div className="env-invite-flap-shadow" aria-hidden="true" />
            <motion.div
              className="env-invite-flap"
              variants={flapVariants}
              initial="closed"
              animate={flapIsOpen ? 'open' : 'closed'}
              transition={flapEase}
              style={{ transformOrigin: 'top center' }}
              aria-hidden="true"
            >
              {realistic && (
                <>
                  <span className="env-art-flap-out">
                    <FlapOuter p={palette} />
                  </span>
                  <FlapInner />
                </>
              )}
            </motion.div>

            <motion.div
              className="env-invite-envelope-body"
              variants={envelopeVariants}
              initial="idle"
              animate={envelopeState}
              transition={envelopeEase}
            >
              {/* Back panel */}
              <div className="env-invite-back" aria-hidden="true" />

              {/* Interior shadow — only visible once contents rise */}
              <div className="env-invite-interior" aria-hidden="true" />

              {/* Contents — clipped inside pocket */}
              <div className="env-invite-contents-clip" aria-hidden={!contentsVisible}>
              <div className="env-invite-contents">
                <div className="env-invite-emerge-stack">
                  <motion.div
                    ref={letterRef}
                    className="env-invite-letter"
                    variants={letterVariants}
                    initial="hidden"
                    animate={isExiting ? 'exitPortal' : letterState}
                    transition={
                      isExiting
                        ? { duration: 0.01 }
                        : letterState === 'rising'
                          ? {
                              ...letterEmergenceEase,
                              opacity: { duration: 0 },
                            }
                          : { duration: 0.01 }
                    }
                  >
                    <div className="env-invite-letter-frame" aria-hidden="true" />
                    <div className="env-invite-letter-inner">
                      {c.letter.showMonogram && siteConfig.couple.monogram && (
                        <span
                          className="env-invite-letter-monogram"
                          style={{ ['--env-letter-monogram' as string]: `url("${siteConfig.couple.monogram.replace(/"/g, '%22')}")` }}
                          aria-hidden="true"
                        />
                      )}
                      {c.letter.label && <span className="env-invite-letter-label">{c.letter.label}</span>}
                      {c.letter.showDate && (
                        <span className={`env-invite-letter-date${c.letter.dateStyle === 'long' ? ' env-invite-letter-date--long' : ''}`}>
                          {c.letter.dateStyle === 'long' ? siteConfig.ceremony.date || siteConfig.wedding.date : letterDateNumeric}
                        </span>
                      )}
                      {c.letter.invited && <span className="env-invite-letter-invited">{c.letter.invited}</span>}
                      <TitleArt
                        art={c.letter.names}
                        color="var(--env-letter-ink)"
                        label={coupleNames}
                        className={
                          c.letter.names.mode === 'text'
                            ? ''
                            : c.letter.names.tint
                              ? 'env-invite-letter-names'
                              : 'w-[min(100%,calc(var(--env-letter-w)*0.72))]'
                        }
                        textClassName="m-0 text-center text-[clamp(1.35rem,calc(var(--env-letter-w)*0.13),2rem)]"
                        aspect={1708 / 920}
                      />
                      {c.letter.message && <span className="env-invite-letter-message">{c.letter.message}</span>}
                      {c.letter.showVenue && (siteConfig.ceremony.location || siteConfig.wedding.venue) && (
                        <span className="env-invite-letter-sub env-invite-letter-venue">{siteConfig.ceremony.location || siteConfig.wedding.venue}</span>
                      )}
                      {c.letter.footer && <span className="env-invite-letter-footer">{c.letter.footer}</span>}
                    </div>
                    {/* important details at the bottom of the card (between the photos) */}
                    {c.letter.showDetails && c.letter.details.trim() && photoLayout !== 'three' && (
                      <div className="env-invite-letter-details">
                        <span className="env-invite-letter-details-orn" aria-hidden="true" />
                        {c.letter.details
                          .split('\n')
                          .map((line) => line.trim())
                          .filter(Boolean)
                          .map((line, i) => (
                            <span key={i} className={i === 0 ? 'env-invite-letter-details-lead' : undefined}>
                              {line}
                            </span>
                          ))}
                      </div>
                    )}
                  </motion.div>

                  {shownPhotos.length > 0 && (
                  <div className="env-invite-photos-emerge">
                    {shownPhotos.map((src, i) => {
                      // two photos sit left and right; one sits in the middle
                      const side = shownPhotos.length === 1 ? 'center' : PHOTO_SIDES[shownPhotos.length === 2 ? (i === 0 ? 0 : 2) : i];
                      return (
                        <PolaroidPhoto
                          key={side}
                          side={side}
                          src={src}
                          alt={coupleNames}
                          variants={side === 'left' ? photoLeftVariants : side === 'right' ? photoRightVariants : photoCenterVariants}
                          photoState={photoState}
                          liftedPhoto={liftedPhoto}
                          onToggle={toggleLiftedPhoto}
                          interactive={photosInteractive}
                          emergenceDelay={side === 'center' ? 0.05 : side === 'left' ? 0.3 : 0.55}
                          reduceMotion={reduceMotion}
                          isExiting={isExiting}
                        />
                      );
                    })}
                  </div>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Closed front skin — solid cover, hides when open */}
            <div className="env-invite-front-closed" aria-hidden="true">
              <div className="env-invite-fold env-invite-fold--tl" />
              <div className="env-invite-fold env-invite-fold--bl" />
              <div className="env-invite-fold env-invite-fold--br" />
              <div className="env-invite-fold env-invite-fold--b" />
              <svg
                className="env-invite-creases"
                viewBox="0 0 460 297"
                preserveAspectRatio="none"
              >
                <line x1="0" y1="0" x2="230" y2="172" />
                <line x1="460" y1="0" x2="230" y2="172" />
                <line x1="0" y1="297" x2="230" y2="172" />
                <line x1="460" y1="297" x2="230" y2="172" />
              </svg>
            </div>

            {/* Front pocket — solid panel + side folds, ALWAYS above contents */}
            <div className="env-invite-pocket" aria-hidden="true">
              {realistic ? (
                <span className="env-art-front">
                  <EnvelopeFront p={palette} />
                </span>
              ) : (
                <>
                  <div className="env-invite-pocket-front" />
                  <div className="env-invite-pocket-left" />
                  <div className="env-invite-pocket-right" />
                </>
              )}
            </div>

            <div className="env-invite-hinge" aria-hidden="true" />
            </motion.div>

            {/* Wax seal — centered on flap junction */}
            <div
              className="env-invite-seal-wrap"
              style={{
                display: sealGone && phase !== 'seal-break' ? 'none' : undefined,
              }}
            >
              <motion.button
                type="button"
                className={`env-invite-seal-btn${c.seal.style === 'image' && c.seal.image ? ' env-invite-seal-btn--image' : realistic ? ' env-invite-seal-btn--wax' : ''}`}
                variants={sealVariants}
                initial="idle"
                animate={sealState}
                transition={
                  sealState === 'break'
                    ? { duration: 0.28, ease: 'easeIn' }
                    : { duration: 0.15, ease: 'easeOut' }
                }
                onClick={handleSealClick}
                disabled={phase !== 'idle'}
                aria-label="Break the wax seal to open the invitation"
              >
                {c.seal.style === 'image' && c.seal.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.seal.image} alt="" className="env-invite-seal-image" />
                ) : realistic ? (
                  <>
                    <WaxSeal color={safeColor(c.seal.color, '#8E2A35')} />
                    {c.seal.showMonogram && siteConfig.couple.monogram && (
                      <StampedMonogram src={siteConfig.couple.monogram} color={safeColor(c.seal.color, '#8E2A35')} />
                    )}
                  </>
                ) : (
                  <>
                    <span className="env-invite-seal-wax-ring" aria-hidden="true" />
                    <span className="env-invite-seal-emboss" aria-hidden="true" />
                    {c.seal.showMonogram && (
                      <span className="env-invite-seal-monogram">
                        <span className="env-invite-seal-monogram-mask" aria-hidden="true" />
                      </span>
                    )}
                  </>
                )}
              </motion.button>
            </div>

            {phase === 'seal-break' && !reduceMotion && (
              <>
                <motion.span
                  className="env-invite-seal-shard"
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: -32, y: -36, opacity: 0, scale: 0.35 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  aria-hidden="true"
                />
                <motion.span
                  className="env-invite-seal-shard"
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: 34, y: 22, opacity: 0, scale: 0.3 }}
                  transition={{ duration: 0.42, ease: 'easeOut' }}
                  aria-hidden="true"
                />
                <motion.span
                  className="env-invite-seal-shard"
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: 18, y: -28, opacity: 0, scale: 0.4 }}
                  transition={{ duration: 0.36, ease: 'easeOut' }}
                  aria-hidden="true"
                />
              </>
            )}
          </div>
        </motion.div>

          {daysToGoLabel && (
            <motion.p
              className="env-invite-days-to-go"
              variants={daysToGoVariants}
              initial="hidden"
              animate={
                isExiting
                  ? 'exit'
                  : phase === 'revealed' || phase === 'cta'
                    ? 'visible'
                    : 'hidden'
              }
              transition={
                isExiting
                  ? { duration: 0.42, ease: [0.4, 0, 1, 1] }
                  : reduceMotion
                    ? { duration: 0.01 }
                    : { ...revealEntryEase, delay: 0.05 }
              }
            >
              {daysToGoLabel}
            </motion.p>
          )}

          </motion.div>

          {c.hint && <p className="env-invite-hint">{c.hint}</p>}
        </div>
      </div>

      <motion.div
        className="env-invite-reveal-copy"
        variants={revealCopyContainerVariants}
        initial="hidden"
        animate={
          isExiting
            ? 'exit'
            : phase === 'revealed' || phase === 'cta'
              ? 'visible'
              : 'hidden'
        }
      >
        {c.revealTitle && <motion.h2 variants={revealCopyItemVariants}>{c.revealTitle}</motion.h2>}
        {c.revealScript && (
          <motion.span className="script" variants={revealCopyItemVariants}>
            {c.revealScript}
          </motion.span>
        )}
      </motion.div>

      <motion.button
        ref={enterBtnRef}
        type="button"
        className="env-invite-enter-btn"
        variants={buttonRevealVariants}
        initial="hidden"
        animate={
          isExiting
            ? 'exit'
            : phase === 'cta'
              ? 'visible'
              : 'hidden'
        }
        whileHover={
          phase === 'cta' && !isExiting && !reduceMotion
            ? { y: -2, x: '-50%', scale: 1.02 }
            : undefined
        }
        whileTap={
          phase === 'cta' && !isExiting && !reduceMotion
            ? { y: 0, x: '-50%', scale: 0.98 }
            : undefined
        }
        onClick={handleEnterInvitation}
        disabled={phase !== 'cta' || isExiting}
      >
        {c.buttonLabel || 'View the Invitation'}
      </motion.button>
    </motion.div>

    {/* A faint warm glow resting on the letter as the circle begins to open */}
    {isExiting && iris && !reduceMotion && (
      <div className="env-invite-fx" aria-hidden="true">
        <motion.span
          className="env-invite-fx-glow"
          style={{ left: iris.x, top: iris.y }}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: [0.6, 1, 1.25], opacity: [0, 0.55, 0] }}
          transition={{ duration: 1.6, times: [0, 0.4, 1], ease: 'easeInOut' }}
        />
      </div>
    )}
    </>
  );
};

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

interface PolaroidPhotoProps {
  side: PhotoSide;
  src: string;
  alt: string;
  variants: Variants;
  photoState: 'hidden' | 'emerge';
  liftedPhoto: PhotoSide | null;
  onToggle: (side: PhotoSide) => void;
  interactive: boolean;
  emergenceDelay: number;
  reduceMotion: boolean | null;
  isExiting?: boolean;
}

function PolaroidPhoto({
  side,
  src,
  alt,
  variants,
  photoState,
  liftedPhoto,
  onToggle,
  interactive,
  emergenceDelay,
  reduceMotion,
  isExiting = false,
}: PolaroidPhotoProps) {
  const canInteract = interactive && !reduceMotion && !isExiting;

  // the entrance ('pop' keyframes) plays once; after that the photo rests on the matching static 'emerge'
  const [popped, setPopped] = useState(false);
  useEffect(() => {
    if (photoState === 'hidden') setPopped(false);
  }, [photoState]);
  const animateState = isExiting
    ? 'exit'
    : photoState === 'hidden'
      ? 'hidden'
      : liftedPhoto === side
        ? 'lifted'
        : popped || reduceMotion
          ? 'emerge'
          : 'pop';

  return (
    <motion.button
      type="button"
      className={`env-invite-polaroid env-invite-polaroid--${side}${liftedPhoto === side ? ' is-lifted' : ''}`}
      onAnimationComplete={(def) => {
        if (def === 'pop') setPopped(true);
      }}
      variants={variants}
      initial="hidden"
      animate={animateState}
      whileHover={canInteract && liftedPhoto !== side ? 'hover' : undefined}
      whileTap={canInteract ? 'press' : undefined}
      transition={
        reduceMotion
          ? { duration: 0.01 }
          : isExiting
            ? { duration: 0.85, ease: [0.4, 0, 0.2, 1], delay: 0.12 }
            : photoState === 'hidden'
              ? { duration: 0.01 }
              : animateState === 'pop'
                ? { ...photoEmergenceEase, delay: emergenceDelay }
                : photoInteractEase
      }
      onClick={(e) => {
        e.stopPropagation();
        if (interactive) onToggle(side);
      }}
      disabled={!interactive}
      aria-label={`View photo ${side}`}
      aria-pressed={liftedPhoto === side}
    >
      <div className="env-invite-polaroid-photo">
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover env-invite-polaroid-img"
          sizes="112px"
          priority
        />
      </div>
    </motion.button>
  );
}
