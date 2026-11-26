'use client';

import { useState, type CSSProperties } from 'react';
import { ArrowUpRight, Layers, Sparkles } from 'lucide-react';
import { PROJECTS } from '@/lib/data';

export default function SelectedWorks() {
  const [tabs, setTabs] = useState<Record<string, 'overview' | 'specs'>>({});

  const getTab = (id: string) => tabs[id] ?? 'overview';
  const setTab = (id: string, next: 'overview' | 'specs') => {
    setTabs((prev) => ({ ...prev, [id]: next }));
  };

  return (
    <section id="selected-works" className="project-journey relative w-full">
      {PROJECTS.map((project, idx) => {
        const activeTab = getTab(project.id);
        return (
          <article
            key={project.id}
            id={`project-${project.id}`}
            data-chapter={idx + 1}
            data-3d-scene={idx + 1}
            data-3d-name={project.title.toUpperCase()}
            data-reveal
            style={{ '--reveal-delay': `${idx * 70}ms` } as CSSProperties}
            className="project-chapter section-frame"
          >
            {/* Mobile dedicated 3D stage clear window */}
            <div className="chapter-art-mobile md:hidden" aria-hidden="true" />

            <div className="chapter-copy">
              <div className="chapter-kicker flex flex-wrap items-center justify-between gap-2 border-y border-line py-2.5 font-label-sm text-label-sm uppercase tracking-wider text-muted">
                <span className="flex items-center gap-2">
                  <span
                    className="inline-block h-1.5 w-1.5"
                    style={{ backgroundColor: project.accentHex }}
                    aria-hidden="true"
                  />
                  WORLD // {project.index}
                </span>
                <span className="text-right text-primary">{project.category}</span>
              </div>

              <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
                <h2 className="chapter-title font-headline-lg uppercase leading-[0.95] tracking-[-0.05em] text-on-background">
                  {project.title}
                </h2>
              </div>

              <p className="mt-3 max-w-xl font-body-md text-[15px] leading-relaxed text-on-surface-variant">
                {project.description}
              </p>

              {/* Compact Overview vs Architecture Specs Toggle */}
              <div className="mt-4 flex items-center gap-2 border-b border-line pb-2.5">
                <button
                  type="button"
                  onClick={() => setTab(project.id, 'overview')}
                  aria-pressed={activeTab === 'overview'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-label-sm text-label-sm uppercase tracking-wider transition-colors ${
                    activeTab === 'overview'
                      ? 'bg-primary text-background'
                      : 'border border-line text-on-surface-variant hover:border-primary hover:text-on-surface'
                  }`}
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Overview
                </button>
                <button
                  type="button"
                  onClick={() => setTab(project.id, 'specs')}
                  aria-pressed={activeTab === 'specs'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-label-sm text-label-sm uppercase tracking-wider transition-colors ${
                    activeTab === 'specs'
                      ? 'bg-primary text-background'
                      : 'border border-line text-on-surface-variant hover:border-primary hover:text-on-surface'
                  }`}
                >
                  <Layers className="h-3 w-3" aria-hidden="true" />
                  Architecture
                </button>
              </div>

              <ul className="chapter-highlights mt-3.5 flex min-h-[7.25rem] flex-col gap-2">
                {(activeTab === 'overview' ? project.highlights : project.architectureSpecs).map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 font-body-sm text-[13px] leading-relaxed text-on-surface-variant"
                  >
                    <span className="chapter-bullet mt-[0.42rem] h-1.5 w-1.5 shrink-0 bg-primary" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="chapter-metrics mt-4 grid grid-cols-2 gap-4 border-y border-line py-3">
                {[project.metric1, project.metric2].map((metric) => (
                  <div key={metric.label} className="flex flex-col gap-0.5">
                    <span className="font-label-sm text-label-sm text-muted">{metric.label}</span>
                    <span className="font-label-lg text-[13px] text-on-surface">{metric.value}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3.5 flex flex-col gap-3">
                <div className="flex flex-wrap gap-x-2 gap-y-1 font-label-sm text-label-sm">
                  {project.tags.map((tag) => (
                    <span key={tag} className="chapter-tech-tag font-label-sm text-label-sm text-on-surface-variant">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                  <span className="inline-flex items-center gap-2 font-label-sm text-label-sm uppercase tracking-wider text-muted">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: project.link ? project.accentHex : '#77767d',
                      }}
                      aria-hidden="true"
                    />
                    {project.statusLabel}
                  </span>

                  {project.link ? (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 border border-primary bg-primary/10 px-3.5 py-1.5 font-label-md text-label-md uppercase tracking-wider text-primary transition-colors hover:bg-primary hover:text-background"
                    >
                      Open Live App <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="shrink-0 border border-line px-3 py-1.5 font-label-sm text-label-sm uppercase tracking-wider text-muted">
                      In Development
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="chapter-art" aria-hidden="true">
              <div className="chapter-art-index">
                {project.index}
                <span> / 03</span>
              </div>
              <div className="chapter-art-caption">
                <span>{project.badge}</span>
                <span className="chapter-art-crosshair">3D STAGE ↘</span>
              </div>
              <span className="chapter-art-coordinate">SWEET STOP // 0{idx + 1}</span>
            </div>
          </article>
        );
      })}
    </section>
  );
}
