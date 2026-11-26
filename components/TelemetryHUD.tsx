'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { CHAPTERS } from '@/lib/data';
import { ScrollStateSnapshot, scrollToChapterTarget } from '@/lib/scrollStops';

export default function TelemetryHUD() {
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [atSweetSpot, setAtSweetSpot] = useState(true);

  useEffect(() => {
    const syncFromSnapshot = (snapshot?: ScrollStateSnapshot) => {
      if (!snapshot) return;
      setProgress(Math.round(snapshot.progressPct));
      setActiveIndex(snapshot.activeIndex);
      setAtSweetSpot(snapshot.atSweetSpot);
    };

    syncFromSnapshot(window.__PORTFOLIO_SCROLL__);

    const onScrollState = (event: Event) => {
      const custom = event as CustomEvent<ScrollStateSnapshot>;
      syncFromSnapshot(custom.detail);
    };

    window.addEventListener('portfolio:scroll-state', onScrollState);
    return () => window.removeEventListener('portfolio:scroll-state', onScrollState);
  }, []);

  const currentChapter = CHAPTERS[activeIndex] ?? CHAPTERS[0];
  const canPrev = activeIndex > 0;
  const canNext = activeIndex < CHAPTERS.length - 1;

  return (
    <>
      <div
        className="scene-progress fixed left-0 right-0 top-[71px] z-40 h-px"
        role="progressbar"
        aria-label="Portfolio scroll progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div className="scene-progress-fill h-full" style={{ width: `${progress}%` }} />
      </div>

      {/* Desktop Waypoint Rail */}
      <nav
        aria-label="Chapter waypoints"
        className="waypoint-rail fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 lg:flex xl:right-6"
      >
        {CHAPTERS.map((ch) => {
          const isActive = ch.index === activeIndex;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => scrollToChapterTarget(ch.index)}
              aria-label={`Jump to ${ch.code} ${ch.label}`}
              aria-current={isActive ? 'step' : undefined}
              className="group flex items-center gap-2.5 py-0.5 text-right"
            >
              <span
                className={`pointer-events-none font-label-sm text-[9px] uppercase tracking-[0.14em] transition-all duration-200 ${
                  isActive
                    ? 'translate-x-0 text-secondary opacity-100'
                    : 'translate-x-1 text-muted opacity-0 group-hover:translate-x-0 group-hover:text-on-surface group-hover:opacity-100'
                }`}
              >
                {ch.code} · {ch.label}
              </span>
              <span
                className={`block transition-all duration-200 ${
                  isActive
                    ? 'h-5 w-[3px] bg-primary shadow-[0_0_10px_rgba(226,132,58,0.8)]'
                    : 'h-2.5 w-[2px] bg-outline/45 group-hover:h-3.5 group-hover:bg-secondary'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Bottom Telemetry & Chapter Stepper */}
      <div className="scene-readout" aria-live="polite" aria-atomic="true">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`scene-readout-light ${atSweetSpot ? 'is-locked' : 'is-moving'}`}
            aria-hidden="true"
          />
          <span className="scene-readout-index">
            {currentChapter.code} / 0{CHAPTERS.length - 1}
          </span>
          <span className="scene-readout-divider" aria-hidden="true" />
          <span className="scene-readout-name">{currentChapter.sceneName}</span>
          <span className="scene-readout-coordinates hidden sm:inline">
            {atSweetSpot ? 'LOCKED' : 'TRANSIT'}
          </span>
        </div>
        <div className="ml-1 flex shrink-0 items-center border-l border-line pl-2">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => canPrev && scrollToChapterTarget(activeIndex - 1)}
            aria-label="Previous chapter"
            className="inline-flex h-6 w-6 items-center justify-center text-on-surface-variant transition-colors hover:text-primary disabled:opacity-25"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => canNext && scrollToChapterTarget(activeIndex + 1)}
            aria-label="Next chapter"
            className="inline-flex h-6 w-6 items-center justify-center text-on-surface-variant transition-colors hover:text-primary disabled:opacity-25"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </>
  );
}
