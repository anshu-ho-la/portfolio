'use client';

import { useEffect, useState } from 'react';
import { Github, Menu, X } from 'lucide-react';
import { SITE } from '@/lib/data';
import { ScrollStateSnapshot, scrollToChapterTarget } from '@/lib/scrollStops';

const NAV = [
  { chapter: 0, id: 'top', label: 'Origin', href: '#top' },
  { chapter: 1, id: 'project-personal-hub', label: 'Work', href: '#project-personal-hub' },
  { chapter: 4, id: 'project-notes', label: 'Craft & Stack', href: '#project-notes' },
  { chapter: 5, id: 'collaboration-terminal', label: 'Contact', href: '#collaboration-terminal' },
];

export default function Header() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = (snap?: ScrollStateSnapshot) => {
      if (snap) setActiveIndex(snap.activeIndex);
    };
    sync(window.__PORTFOLIO_SCROLL__);

    const onScrollState = (e: Event) => {
      sync((e as CustomEvent<ScrollStateSnapshot>).detail);
    };
    window.addEventListener('portfolio:scroll-state', onScrollState);
    return () => window.removeEventListener('portfolio:scroll-state', onScrollState);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const navIsCurrent = (chapter: number) => {
    if (chapter === 1) return activeIndex >= 1 && activeIndex <= 3;
    return activeIndex === chapter;
  };

  const handleJump = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    setOpen(false);
    scrollToChapterTarget(target);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-background/88 backdrop-blur-md">
      <div className="flex h-[4.5rem] w-full items-center justify-between gap-space-md px-margin md:px-margin-tablet lg:px-margin-desktop">
        <a
          href="#top"
          onClick={(e) => handleJump(e, '#top')}
          className="flex items-center gap-2.5 font-label-lg text-label-lg uppercase tracking-[0.14em] text-on-surface transition-colors hover:text-primary"
        >
          <span className="h-2 w-2 bg-primary shadow-[0_0_8px_rgba(226,132,58,0.8)]" aria-hidden="true" />
          <span>{SITE.mark}</span>
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => {
            const current = navIsCurrent(item.chapter);
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleJump(e, item.href)}
                aria-current={current ? 'location' : undefined}
                className={`px-3 py-2 font-label-md text-label-md uppercase tracking-wider transition-colors ${
                  current ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={SITE.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`GitHub ${SITE.githubHandle}`}
            className="hidden items-center gap-1.5 border border-line px-3 py-2 font-label-sm text-label-sm text-on-surface-variant transition-colors hover:border-primary hover:text-on-surface sm:inline-flex"
          >
            <Github className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{SITE.githubHandle}</span>
          </a>

          <a
            href="#collaboration-terminal"
            onClick={(e) => handleJump(e, '#collaboration-terminal')}
            className="hidden items-center gap-2 border border-primary bg-primary/10 px-4 py-2 font-label-md text-label-md uppercase tracking-wider text-primary transition-colors hover:bg-primary hover:text-background sm:inline-flex"
          >
            Say hello <span aria-hidden="true">↗</span>
          </a>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center border border-line text-on-surface transition-colors hover:border-primary hover:text-primary lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="flex flex-col gap-1 border-t border-line bg-background px-margin py-space-md md:px-margin-tablet lg:hidden"
        >
          {NAV.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => handleJump(e, item.href)}
              className="border-b border-line py-3 font-label-lg text-label-lg uppercase tracking-wider text-on-surface transition-colors hover:text-primary"
            >
              {item.label}
            </a>
          ))}
          <a
            href={SITE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-2 py-2.5 font-label-md text-label-md text-on-surface-variant hover:text-primary"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            GitHub ({SITE.githubHandle}) ↗
          </a>
        </nav>
      )}
    </header>
  );
}
