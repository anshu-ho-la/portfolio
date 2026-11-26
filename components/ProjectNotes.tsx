import { ArrowDown } from 'lucide-react';
import type { CSSProperties } from 'react';
import { PROJECT_NOTES, STACK_GROUPS } from '@/lib/data';

export default function ProjectNotes() {
  return (
    <section
      id="project-notes"
      data-chapter="4"
      data-3d-scene="4"
      data-3d-name="CRAFT & STACK"
      className="project-chapter section-frame border-t border-line"
    >
      <div className="chapter-art-mobile md:hidden" aria-hidden="true" />

      <div className="chapter-copy">
        <div className="flex items-center justify-between gap-4 border-y border-line py-2 font-label-sm text-label-sm uppercase tracking-widest text-muted">
          <span className="text-primary">[ 04 // CRAFT &amp; STACK ]</span>
          <span>COMPUTER ENGINEERING</span>
        </div>

        <h2 className="chapter-title mt-3 font-headline-lg uppercase leading-[0.95] tracking-[-0.05em] text-on-background">
          How I Build
        </h2>
        <p className="mt-2 max-w-xl font-body-md text-[14.5px] leading-relaxed text-on-surface-variant">
          Focused on cohesive software architecture—bridging systems-level backends, native clients, real-time state, and interactive 3D web craft.
        </p>

        <div className="mt-3 divide-y divide-line border-y border-line">
          {PROJECT_NOTES.map((item) => (
            <article
              key={item.id}
              data-reveal
              style={{ '--reveal-delay': `${Number(item.index) * 60}ms` } as CSSProperties}
              className="grid gap-1 py-2 sm:grid-cols-12 sm:items-baseline sm:gap-3"
            >
              <span className="font-label-sm text-label-sm text-primary sm:col-span-1">
                {item.index}
              </span>
              <h3 className="font-label-lg text-[12.5px] uppercase tracking-wide text-on-surface sm:col-span-4">
                {item.title}
              </h3>
              <p className="font-body-sm text-[12.5px] leading-snug text-on-surface-variant sm:col-span-7">
                {item.description}
              </p>
            </article>
          ))}
        </div>

        {/* Core Technical Stack */}
        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          {STACK_GROUPS.map((group) => (
            <div key={group.label} className="border border-line/80 bg-surface-container-low/70 p-2">
              <span className="block font-label-sm text-[9px] tracking-[0.14em] text-primary">
                {group.label}
              </span>
              <p className="mt-1 font-label-sm text-[10.5px] leading-relaxed text-on-surface-variant">
                {group.items.join(' · ')}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between gap-4 border-t border-line pt-2.5">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-muted">
            EXPLODED ARCHITECTURE MONOLITH
          </span>
          <a
            href="#collaboration-terminal"
            className="inline-flex items-center gap-1.5 font-label-md text-label-md uppercase tracking-wider text-primary transition-colors hover:text-on-surface"
          >
            Contact signal <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="chapter-art" aria-hidden="true">
        <div className="chapter-art-index">
          04<span> / 05</span>
        </div>
        <div className="chapter-art-caption">
          <span>SYSTEMS / CLIENTS / REALTIME</span>
          <span className="chapter-art-crosshair">LAYER STACK ↘</span>
        </div>
        <span className="chapter-art-coordinate">SWEET STOP // 04</span>
      </div>
    </section>
  );
}
