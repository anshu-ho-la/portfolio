import { ArrowUpRight, MoveUp } from 'lucide-react';
import { SITE } from '@/lib/data';

const LINKS = [
  { label: 'Origin', href: '#top' },
  { label: 'Work', href: '#project-personal-hub' },
  { label: 'Craft & Stack', href: '#project-notes' },
];

export default function Footer() {
  return (
    <footer className="relative z-10 w-full border-t border-line bg-background/88 pb-14 backdrop-blur-sm md:pb-0">
      <div className="flex w-full flex-col gap-2.5 px-margin py-3.5 md:px-margin-tablet md:pr-[22rem] lg:px-margin-desktop lg:pr-[24rem]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="#top" className="font-label-lg text-label-lg uppercase tracking-wider text-on-surface hover:text-primary">
              {SITE.name}
            </a>
            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-4 gap-y-1 font-label-sm text-label-sm">
              {LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-on-surface-variant transition-colors hover:text-primary"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={SITE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-on-surface-variant transition-colors hover:text-primary"
              >
                GitHub <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${SITE.email}`}
                className="inline-flex items-center gap-1 text-on-surface-variant transition-colors hover:text-primary"
              >
                Email <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </nav>
          </div>

          <a
            href="#top"
            className="inline-flex items-center gap-1.5 border border-line px-3 py-1.5 font-label-sm text-label-sm uppercase tracking-wider text-on-surface transition-colors hover:border-primary hover:text-primary"
          >
            <MoveUp className="h-3.5 w-3.5" aria-hidden="true" />
            Back to top
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-2 font-label-sm text-[10px] text-muted">
          <span>© {new Date().getFullYear()} {SITE.name}</span>
          <span>COMPUTER ENGINEERING · THREE.JS PORTFOLIO</span>
        </div>
      </div>
    </footer>
  );
}
