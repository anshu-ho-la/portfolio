'use client';

import { useEffect } from 'react';
import {
  ChapterBounds,
  ScrollStateSnapshot,
  computeChapterBounds,
  getNearestStopY,
  getSceneProgress,
} from '@/lib/scrollStops';

declare global {
  interface Window {
    __PORTFOLIO_SCROLL__?: ScrollStateSnapshot;
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function normalizeWheelDelta(event: WheelEvent) {
  if (event.deltaMode === 1) return event.deltaY * 32;
  if (event.deltaMode === 2) return event.deltaY * window.innerHeight;
  return event.deltaY;
}

export default function MotionSystem() {
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    // 1. Reveal observer for [data-reveal] elements
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    let revealObserver: IntersectionObserver | null = null;

    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    } else {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-revealed');
            revealObserver?.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
      );
      revealEls.forEach((el) => revealObserver?.observe(el));
      document.documentElement.classList.add('motion-ready');
    }

    // 2. Chapter sweet-stop & continuous telemetry state
    let chapters: ChapterBounds[] = computeChapterBounds();
    let stops: number[] = [];
    const rebuildStops = () => {
      chapters = computeChapterBounds();
      const set = new Set<number>();
      chapters.forEach((ch) => {
        set.add(ch.entryY);
        set.add(ch.exitY);
      });
      stops = Array.from(set).sort((a, b) => a - b);
    };
    rebuildStops();

    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let velocity = 0;
    let lastDirection = 0;

    let glideRaf = 0;
    let isGliding = false;
    let isMagneticGlide = false;
    let magneticTargetStop: number | null = null;
    let isTouching = false;

    let idleTimer: number | undefined;
    let detentTimer: number | undefined;
    let detentPush = 0;
    let detentDir = 0;
    let releasedStopY: number | null = null;
    let releaseGraceUntil = 0;

    const publishSnapshot = (scrollY = window.scrollY) => {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const progressPct = maxScroll > 0 ? clamp((scrollY / maxScroll) * 100, 0, 100) : 0;
      const sceneProgress = getSceneProgress(scrollY, chapters);
      const activeIdx = clamp(Math.round(sceneProgress), 0, Math.max(0, chapters.length - 1));
      const nearest = getNearestStopY(scrollY, chapters);
      const snapshot: ScrollStateSnapshot = {
        scrollY,
        maxScroll,
        progressPct,
        sceneProgress,
        activeIndex: activeIdx,
        activeName: chapters[activeIdx]?.name || 'ORIGIN',
        atSweetSpot: nearest.dist <= 10,
        velocity,
        chapters,
      };
      window.__PORTFOLIO_SCROLL__ = snapshot;
      window.dispatchEvent(new CustomEvent('portfolio:scroll-state', { detail: snapshot }));
    };

    const cancelGlide = () => {
      if (glideRaf) cancelAnimationFrame(glideRaf);
      glideRaf = 0;
      isGliding = false;
      isMagneticGlide = false;
      magneticTargetStop = null;
    };

    const glideTo = (targetY: number, duration = 420, magnetic = false) => {
      cancelGlide();
      const startY = window.scrollY;
      const clampedTarget = clamp(Math.round(targetY), 0, Math.max(0, document.documentElement.scrollHeight - window.innerHeight));
      const delta = clampedTarget - startY;
      if (Math.abs(delta) < 2) {
        if (Math.abs(delta) >= 1) window.scrollTo({ top: clampedTarget, behavior: 'auto' });
        publishSnapshot(clampedTarget);
        return;
      }

      if (reducedMotion) {
        window.scrollTo({ top: clampedTarget, behavior: 'auto' });
        publishSnapshot(clampedTarget);
        return;
      }

      isGliding = true;
      isMagneticGlide = magnetic;
      magneticTargetStop = magnetic ? clampedTarget : null;
      const startTime = performance.now();

      const step = (now: number) => {
        if (!isGliding) return;
        const elapsed = now - startTime;
        const t = clamp(elapsed / duration, 0, 1);
        const eased = 1 - Math.pow(1 - t, 3.6);
        const nextY = startY + delta * eased;
        window.scrollTo({ top: nextY, behavior: 'auto' });
        lastScrollY = nextY;
        publishSnapshot(nextY);

        if (t < 1) {
          glideRaf = requestAnimationFrame(step);
        } else {
          window.scrollTo({ top: clampedTarget, behavior: 'auto' });
          isGliding = false;
          isMagneticGlide = false;
          magneticTargetStop = null;
          glideRaf = 0;
          lastScrollY = clampedTarget;
          velocity = 0;
          publishSnapshot(clampedTarget);
        }
      };

      glideRaf = requestAnimationFrame(step);
    };

    const isInsideFreeReadingZone = (y: number) => {
      return chapters.some(
        (ch) => ch.exitY > ch.entryY + 12 && y > ch.entryY + 10 && y < ch.exitY - 10,
      );
    };

    const settleBoundaryIfStraddling = () => {
      if (reducedMotion || isGliding || isTouching) return;
      if (performance.now() < releaseGraceUntil) return;

      rebuildStops();
      const y = window.scrollY;
      if (chapters.length === 0) return;

      // Never pull away while reading the middle of a tall section
      if (isInsideFreeReadingZone(y)) return;

      const nearest = getNearestStopY(y, chapters);
      if (nearest.dist <= 3) {
        // Snap exact 1-3px subpixel drift silently
        if (nearest.dist > 0.5) {
          window.scrollTo({ top: nearest.stopY, behavior: 'auto' });
          publishSnapshot(nearest.stopY);
        }
        return;
      }

      // Check if straddling a transition gap between chapter[i].exitY and chapter[i+1].entryY
      for (let i = 0; i < chapters.length - 1; i++) {
        const curr = chapters[i];
        const next = chapters[i + 1];
        if (y > curr.exitY && y < next.entryY) {
          const gap = Math.max(1, next.entryY - curr.exitY);
          const ratio = (y - curr.exitY) / gap;
          let target: number;
          if (lastDirection > 0) {
            target = ratio >= 0.16 ? next.entryY : curr.exitY;
          } else if (lastDirection < 0) {
            target = ratio <= 0.84 ? curr.exitY : next.entryY;
          } else {
            target = ratio >= 0.5 ? next.entryY : curr.exitY;
          }
          glideTo(target, 420, false);
          return;
        }
      }

      // Fallback: if slightly offset near a stop, clean it up smoothly
      if (nearest.dist <= 140) {
        glideTo(nearest.stopY, 320, false);
      }
    };

    const scheduleIdleSettle = (delayMs = 135) => {
      if (idleTimer !== undefined) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        idleTimer = undefined;
        settleBoundaryIfStraddling();
      }, delayMs);
    };

    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const dt = Math.max(8, now - lastScrollTime);
      const dy = y - lastScrollY;
      velocity = dy / dt; // px per ms
      if (Math.abs(dy) > 0.5) lastDirection = Math.sign(dy);

      lastScrollY = y;
      lastScrollTime = now;

      if (releasedStopY !== null && Math.abs(y - releasedStopY) > 120) {
        releasedStopY = null;
      }

      publishSnapshot(y);

      if (!isGliding && !isTouching && !reducedMotion) {
        scheduleIdleSettle(135);
      }
    };

    const onWheel = (event: WheelEvent) => {
      if (reducedMotion || event.ctrlKey) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

      const dy = normalizeWheelDelta(event);
      if (Math.abs(dy) < 0.5) return;

      lastDirection = Math.sign(dy);

      // If user scrolls manually during a deliberate jump glide (nav click), hand back control
      if (isGliding && !isMagneticGlide) {
        cancelGlide();
        releaseGraceUntil = performance.now() + 200;
        return;
      }

      const y = window.scrollY;
      const now = performance.now();

      if (idleTimer !== undefined) {
        window.clearTimeout(idleTimer);
        idleTimer = undefined;
      }

      // Reset push accumulator if direction flips
      if (detentDir !== 0 && Math.sign(dy) !== detentDir) {
        detentPush = 0;
      }
      detentDir = Math.sign(dy);

      if (detentTimer !== undefined) window.clearTimeout(detentTimer);
      detentTimer = window.setTimeout(() => {
        detentTimer = undefined;
        detentPush = 0;
        detentDir = 0;
      }, 260);

      // Allow free reading inside tall sections unless crossing boundary out
      for (const ch of chapters) {
        if (ch.exitY > ch.entryY + 12 && y > ch.entryY + 12 && y < ch.exitY - 12) {
          if ((dy < 0 && y + dy > ch.entryY + 4) || (dy > 0 && y + dy < ch.exitY - 4)) {
            return;
          }
        }
      }

      // If currently resting inside (or magnetically arriving at) a sweet-spot detent
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if ((y <= 1 && dy < 0) || (y >= maxScroll - 1 && dy > 0)) return;

      const activeStop =
        isMagneticGlide && magneticTargetStop !== null && releasedStopY !== magneticTargetStop
          ? magneticTargetStop
          : stops.find((s) => Math.abs(y - s) <= 24 && releasedStopY !== s);

      if (activeStop !== undefined && now > releaseGraceUntil) {
        // Fast intentional flick breaks straight through without catching
        if (Math.abs(dy) >= 150) {
          cancelGlide();
          releasedStopY = activeStop;
          detentPush = 0;
          releaseGraceUntil = now + 260;
          return;
        }

        detentPush += dy;
        const threshold = 92;

        if (Math.abs(detentPush) < threshold) {
          event.preventDefault();
          if (!isMagneticGlide) {
            const subtleNudge = clamp(detentPush * 0.13, -10, 10);
            const nextY = clamp(activeStop + subtleNudge, 0, maxScroll);
            window.scrollTo({ top: nextY, behavior: 'auto' });
            lastScrollY = nextY;
            publishSnapshot(nextY);
            scheduleIdleSettle(150);
          }
          return;
        }

        // Threshold overcome! Release cleanly and continue scrolling
        cancelGlide();
        releasedStopY = activeStop;
        detentPush = 0;
        releaseGraceUntil = now + 280;
        return;
      }

      // Approaching & crossing a sweet spot gently -> magnetize cleanly onto the stop
      if (now > releaseGraceUntil && Math.abs(dy) < 160) {
        for (const stopY of stops) {
          if (releasedStopY === stopY) continue;
          const crossingDown = dy > 0 && y < stopY - 2 && y + dy >= stopY - 12;
          const crossingUp = dy < 0 && y > stopY + 2 && y + dy <= stopY + 12;
          if (crossingDown || crossingUp) {
            event.preventDefault();
            detentPush = 0;
            glideTo(stopY, 240, true);
            return;
          }
        }
      }

      scheduleIdleSettle(145);
    };

    const onTouchStart = () => {
      isTouching = true;
      cancelGlide();
      if (idleTimer !== undefined) {
        window.clearTimeout(idleTimer);
        idleTimer = undefined;
      }
    };

    const onTouchEnd = () => {
      isTouching = false;
      scheduleIdleSettle(170);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) {
        cancelGlide();
        releaseGraceUntil = performance.now() + 220;
        scheduleIdleSettle(200);
      }
    };

    const onScrollEnd = () => {
      if (!isGliding && !isTouching && !reducedMotion) {
        scheduleIdleSettle(40);
      }
    };

    const handleScrollToEvent = (event: Event) => {
      const custom = event as CustomEvent<{ target: number | string; duration?: number }>;
      const detail = custom.detail;
      if (!detail) return;
      rebuildStops();

      let targetY: number | undefined;
      if (typeof detail.target === 'number') {
        targetY = chapters[detail.target]?.sweetY;
      } else if (typeof detail.target === 'string') {
        const cleanId = detail.target.replace(/^#/, '');
        const resolvedId = cleanId === 'selected-works' ? 'project-personal-hub' : cleanId;
        const match = chapters.find((c) => c.id === resolvedId);
        if (match) {
          targetY = match.sweetY;
        } else {
          const el = document.getElementById(resolvedId);
          if (el) {
            const headerH = document.querySelector('header')?.getBoundingClientRect().height ?? 72;
            targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerH);
          }
        }
      }

      if (targetY !== undefined) {
        releasedStopY = targetY;
        releaseGraceUntil = performance.now() + (detail.duration ?? 640) + 120;
        glideTo(targetY, detail.duration ?? 640, false);
      }
    };

    const onDocumentClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      if (hash === '#main-content') return;
      event.preventDefault();
      window.history.replaceState(null, '', hash);
      handleScrollToEvent(
        new CustomEvent('portfolio:scroll-to', { detail: { target: hash, duration: 640 } }),
      );
    };

    const onResize = () => {
      rebuildStops();
      publishSnapshot(window.scrollY);
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        cancelGlide();
        revealEls.forEach((el) => el.classList.add('is-revealed'));
      }
    };

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          rebuildStops();
          publishSnapshot(window.scrollY);
        })
      : null;
    if (resizeObserver) {
      resizeObserver.observe(document.body);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scrollend', onScrollEnd);
    window.addEventListener('resize', onResize);
    window.addEventListener('portfolio:scroll-to', handleScrollToEvent);
    document.addEventListener('click', onDocumentClick);
    motionQuery.addEventListener('change', onReducedMotionChange);

    // Initial telemetry publish
    publishSnapshot(window.scrollY);

    return () => {
      cancelGlide();
      if (idleTimer !== undefined) window.clearTimeout(idleTimer);
      if (detentTimer !== undefined) window.clearTimeout(detentTimer);
      revealObserver?.disconnect();
      resizeObserver?.disconnect();
      document.documentElement.classList.remove('motion-ready');
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('portfolio:scroll-to', handleScrollToEvent);
      document.removeEventListener('click', onDocumentClick);
      motionQuery.removeEventListener('change', onReducedMotionChange);
    };
  }, []);

  return null;
}
