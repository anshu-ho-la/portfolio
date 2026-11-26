export interface ChapterBounds {
  index: number;
  id: string;
  name: string;
  top: number;
  bottom: number;
  height: number;
  entryY: number;
  exitY: number;
  sweetY: number;
  plateauStart: number;
  plateauEnd: number;
}

export interface ScrollStateSnapshot {
  scrollY: number;
  maxScroll: number;
  progressPct: number;
  sceneProgress: number;
  activeIndex: number;
  activeName: string;
  atSweetSpot: boolean;
  velocity: number;
  chapters: ChapterBounds[];
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function quinticSmoothstep(t: number) {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function getHeaderHeight() {
  const header = document.querySelector<HTMLElement>('header');
  return header ? Math.round(header.getBoundingClientRect().height) : 72;
}

export function computeChapterBounds(): ChapterBounds[] {
  const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]')).sort(
    (a, b) => Number(a.dataset.chapter || 0) - Number(b.dataset.chapter || 0),
  );
  if (elements.length === 0) return [];

  const headerHeight = getHeaderHeight();
  const vh = window.innerHeight;
  const avail = Math.max(240, vh - headerHeight);
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
  const scrollY = window.scrollY;

  const raw = elements.map((el, i) => {
    const rect = el.getBoundingClientRect();
    const top = rect.top + scrollY;
    const height = rect.height;
    const bottom = top + height;
    const fitsViewport = height <= avail + 18;

    let entryY: number;
    let exitY: number;
    let sweetY: number;

    if (fitsViewport) {
      const centerOffset = i === 0 ? 0 : Math.max(0, (avail - height) * 0.45);
      const y = i === 0 ? 0 : clamp(Math.round(top - headerHeight - centerOffset), 0, maxScroll);
      entryY = y;
      exitY = y;
      sweetY = y;
    } else {
      entryY = i === 0 ? 0 : clamp(Math.round(top - headerHeight), 0, maxScroll);
      exitY = clamp(Math.round(bottom - vh), entryY, maxScroll);
      sweetY = entryY;
    }

    return {
      index: Number(el.dataset.chapter ?? i),
      id: el.id || `chapter-${i}`,
      name: el.dataset['3dName'] || `CHAPTER 0${i}`,
      top,
      bottom,
      height,
      entryY,
      exitY,
      sweetY,
      plateauStart: entryY,
      plateauEnd: exitY,
    };
  });

  // Add subtle plateau cushions around single-viewport sweet spots without overlapping neighbors
  const cushion = Math.min(34, avail * 0.045);
  for (let i = 0; i < raw.length; i++) {
    const curr = raw[i];
    if (curr.entryY === curr.exitY) {
      const prevMax = i > 0 ? (raw[i - 1].exitY + curr.entryY) * 0.5 : 0;
      const nextMin = i < raw.length - 1 ? (curr.exitY + raw[i + 1].entryY) * 0.5 : maxScroll;
      curr.plateauStart = i === 0 ? 0 : Math.max(prevMax, curr.sweetY - cushion);
      curr.plateauEnd = i === raw.length - 1 ? maxScroll : Math.min(nextMin, curr.sweetY + cushion);
    } else {
      curr.plateauStart = curr.entryY;
      curr.plateauEnd = curr.exitY;
    }
  }

  return raw;
}

export function getSceneProgress(scrollY: number, chapters: ChapterBounds[]): number {
  if (chapters.length === 0) return 0;
  if (chapters.length === 1) return 0;
  if (scrollY <= chapters[0].plateauEnd) return 0;
  const last = chapters.length - 1;
  if (scrollY >= chapters[last].plateauStart) return last;

  for (let i = 0; i < last; i++) {
    const curr = chapters[i];
    const next = chapters[i + 1];
    if (scrollY <= curr.plateauEnd) return i;
    if (scrollY < next.plateauStart) {
      const span = Math.max(1, next.plateauStart - curr.plateauEnd);
      const t = (scrollY - curr.plateauEnd) / span;
      return i + quinticSmoothstep(t);
    }
  }
  return last;
}

export function getNearestStopY(scrollY: number, chapters: ChapterBounds[]): { stopY: number; dist: number; chapterIndex: number } {
  let bestStopY = 0;
  let bestDist = Infinity;
  let bestChapter = 0;

  for (const ch of chapters) {
    const stops = ch.entryY === ch.exitY ? [ch.sweetY] : [ch.entryY, ch.exitY];
    for (const s of stops) {
      const d = Math.abs(scrollY - s);
      if (d < bestDist) {
        bestDist = d;
        bestStopY = s;
        bestChapter = ch.index;
      }
    }
  }
  return { stopY: bestStopY, dist: bestDist, chapterIndex: bestChapter };
}

export function scrollToChapterTarget(target: number | string, duration = 620) {
  window.dispatchEvent(
    new CustomEvent('portfolio:scroll-to', {
      detail: { target, duration },
    }),
  );
}
