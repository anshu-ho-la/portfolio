import { ArrowDown, ArrowUpRight, Github } from 'lucide-react';
import { PROJECTS, SITE } from '@/lib/data';

export default function Hero() {
  return (
    <section
      id="top"
      data-chapter="0"
      data-3d-scene="0"
      data-3d-name="ORIGIN"
      className="hero-experience section-frame relative flex min-h-[calc(100svh-4.5rem)] w-full flex-col justify-between px-margin pb-16 pt-4 md:px-margin-tablet md:pb-6 lg:px-margin-desktop"
    >
      {/* Top Datum Rail */}
      <div className="hero-top-rail flex flex-col justify-between gap-1.5 border-y border-line/80 py-2 font-label-sm text-label-sm text-muted sm:flex-row sm:items-center">
        <span className="hero-topline flex items-center gap-2.5 text-on-surface-variant">
          <span className="hero-status-dot h-1.5 w-1.5 bg-primary" aria-hidden="true" />
          {SITE.availability}
        </span>
        <span className="hero-topline hero-topline-secondary">SCROLL TO TRAVERSE WORLDS ↓</span>
      </div>

      {/* Mobile clear stage spacer OUTSIDE .hero-copy so 3D Astrolabe stays unblurred above text */}
      <div className="h-[28svh] w-full md:hidden" aria-hidden="true" />

      {/* Main Split: Copy cleanly on left; Right side left wide open for the 3D Astrolabe */}
      <div className="my-auto grid items-center gap-6 py-4 lg:grid-cols-12">
        <div className="hero-copy flex flex-col items-start gap-3.5 lg:col-span-6">
          <p className="hero-role font-label-sm text-label-sm uppercase tracking-[0.18em] text-primary">
            {SITE.role}
          </p>

          <h1 className="hero-headline max-w-2xl text-[clamp(2.2rem,4.7vw,4.55rem)] font-light uppercase leading-[0.92] tracking-[-0.055em] text-on-background">
            <span className="hero-line-mask">
              <span className="hero-line" style={{ animationDelay: '120ms' }}>
                Software for
              </span>
            </span>
            <span className="hero-line-mask">
              <span className="hero-line" style={{ animationDelay: '240ms' }}>
                systems, play &amp;
              </span>
            </span>
            <span className="hero-line-mask">
              <em className="hero-line hero-accent" style={{ animationDelay: '360ms' }}>
                connection.
              </em>
            </span>
          </h1>

          <p className="hero-description max-w-xl text-sm font-light leading-relaxed text-on-surface-variant md:text-[17px]">
            {SITE.bio}
          </p>

          <div className="hero-action mt-1.5 flex flex-wrap items-center gap-3">
            <a
              href="#project-personal-hub"
              className="group inline-flex items-center gap-2.5 border border-primary bg-primary px-4 py-2 font-label-md text-label-md uppercase tracking-wider text-background transition-colors hover:bg-secondary"
            >
              Enter project space
              <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
            </a>

            <a
              href={SITE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-line bg-surface-container-low/80 px-4 py-2 font-label-md text-label-md uppercase tracking-wider text-on-surface transition-colors hover:border-primary hover:text-primary"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              {SITE.githubHandle}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Right visual spacer framing the 3D scene */}
        <div className="hidden lg:col-span-6 lg:flex lg:h-full lg:items-end lg:justify-end" aria-hidden="true">
          <div className="pointer-events-none select-none border-t border-primary/40 pt-2 text-right font-label-sm text-label-sm tracking-[0.16em] text-secondary/75">
            00 / ASTROLABE — MOVE POINTER TO PARALLAX
          </div>
        </div>
      </div>

      {/* Bottom Horizontal Chapter Strip (constrained left on desktop so bottom-right HUD never overlaps) */}
      <div className="hero-bottom grid gap-2.5 border-t border-line pt-3 sm:grid-cols-3 md:max-w-[calc(100%-21rem)]">
        {PROJECTS.map((project, i) => (
          <a
            key={project.id}
            href={`#project-${project.id}`}
            style={{ animationDelay: `${420 + i * 90}ms` }}
            className="hero-index-item group flex items-center justify-between gap-2 border border-line/70 bg-surface-container-lowest/70 px-3 py-2 backdrop-blur-sm transition-colors hover:border-primary/70"
          >
            <div className="min-w-0">
              <span className="block font-label-sm text-[9px] tracking-[0.16em] text-primary">
                WORLD // 0{i + 1}
              </span>
              <span className="block truncate font-body-sm text-[13px] text-on-surface transition-colors group-hover:text-primary">
                {project.title}
              </span>
            </div>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
