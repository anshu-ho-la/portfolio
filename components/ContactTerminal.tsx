'use client';

import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Mail, Send } from 'lucide-react';
import { SITE } from '@/lib/data';
import Footer from '@/components/Footer';

const SCOPES = ['Full-Stack Product', 'Cross-Platform App', 'Creative / 3D Web', 'Collaboration'];

export default function ContactTerminal() {
  const [email, setEmail] = useState('');
  const [selectedScope, setSelectedScope] = useState(SCOPES[0]);
  const [brief, setBrief] = useState('');
  const [draftStarted, setDraftStarted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback noop if clipboard unavailable
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = encodeURIComponent(`Portfolio inquiry — ${selectedScope}`);
    const body = encodeURIComponent(
      `Topic: ${selectedScope}\nReply to: ${email}\n\n${brief || 'Hi Anshu, I would love to connect regarding a project or opportunity.'}`,
    );
    window.location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`;
    setDraftStarted(true);
  };

  return (
    <section
      id="collaboration-terminal"
      data-chapter="5"
      data-3d-scene="5"
      data-3d-name="SIGNAL"
      className="final-chapter section-frame relative flex min-h-[calc(100svh-4.5rem)] w-full flex-col justify-between border-t border-line bg-surface-container-lowest/45"
    >
      <div className="my-auto grid w-full items-center gap-6 px-margin pb-6 pt-5 md:px-margin-tablet lg:grid-cols-12 lg:gap-8 lg:px-margin-desktop">
        {/* Mobile 3D Beacon clear stage spacer */}
        <div className="h-[22svh] w-full md:hidden" aria-hidden="true" />

        {/* Left info & quick links */}
        <div className="flex flex-col gap-3.5 border-l border-primary/45 bg-background/75 p-4 backdrop-blur-md lg:col-span-4">
          <div className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">
              [ 05 // SIGNAL &amp; CONTACT ]
            </span>
            <h2 className="font-headline-lg text-[clamp(1.85rem,3.1vw,2.9rem)] uppercase leading-[0.95] tracking-[-0.04em] text-on-background">
              Let&apos;s build something.
            </h2>
          </div>

          <p className="font-body-sm text-[14px] leading-relaxed text-on-surface-variant">
            Always open to interesting software engineering challenges, product collaborations, and opportunities while studying Computer Engineering.
          </p>

          <div className="grid gap-2.5 border-t border-line pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="block font-label-sm text-[9px] tracking-[0.14em] text-muted">DIRECT EMAIL</span>
                <a
                  href={`mailto:${SITE.email}`}
                  className="inline-flex items-center gap-1.5 break-all font-label-md text-[13px] text-on-surface transition-colors hover:text-primary"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  {SITE.email}
                </a>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 border border-line bg-background/90 px-2.5 py-1 font-label-sm text-label-sm uppercase text-on-surface-variant transition-colors hover:border-primary hover:text-primary"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-primary" aria-hidden="true" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" /> Copy
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-line/60 pt-2.5">
              <div>
                <span className="block font-label-sm text-[9px] tracking-[0.14em] text-muted">GITHUB</span>
                <a
                  href={SITE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-label-md text-[13px] text-on-surface transition-colors hover:text-primary"
                >
                  <Github className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  github.com/anshu-ho-la
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Center Compact Message Terminal */}
        <div className="overflow-hidden border border-line bg-background/90 backdrop-blur-md lg:col-span-5">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5 font-label-sm text-label-sm text-muted">
            <span>DISPATCH MESSAGE</span>
            <span className="text-primary">MAILTO DRAFT</span>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="reply-email" className="font-label-sm text-label-sm uppercase text-muted">
                Your email
              </label>
              <input
                id="reply-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full border border-line bg-surface-container-low px-3 py-2 font-body-sm text-sm text-on-surface outline-none transition-colors placeholder:text-muted focus:border-primary"
              />
            </div>

            <fieldset className="flex flex-col gap-1">
              <legend className="mb-1 font-label-sm text-label-sm uppercase text-muted">
                Topic
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {SCOPES.map((scope) => (
                  <button
                    key={scope}
                    type="button"
                    aria-pressed={selectedScope === scope}
                    onClick={() => setSelectedScope(scope)}
                    className={`border px-2.5 py-1 font-label-sm text-label-sm transition-colors ${
                      selectedScope === scope
                        ? 'border-primary bg-primary text-background'
                        : 'border-line text-on-surface-variant hover:border-primary hover:text-on-surface'
                    }`}
                  >
                    {scope}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-col gap-1">
              <label htmlFor="project-brief" className="font-label-sm text-label-sm uppercase text-muted">
                Message
              </label>
              <textarea
                id="project-brief"
                name="brief"
                rows={3}
                value={brief}
                onChange={(event) => setBrief(event.target.value)}
                placeholder="Tell me what you're working on..."
                className="w-full resize-none border border-line bg-surface-container-low px-3 py-2 font-body-sm text-sm text-on-surface outline-none transition-colors placeholder:text-muted focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-2.5">
              <span className="font-label-sm text-[10px] text-muted">
                Opens your default email client
              </span>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 bg-primary px-4 py-2 font-label-md text-label-md uppercase tracking-wider text-background transition-colors hover:bg-secondary"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Send Note
              </button>
            </div>

            {draftStarted && (
              <p role="status" className="border-t border-line pt-2 font-label-sm text-label-sm text-primary">
                Draft opened — or write directly to{' '}
                <a className="underline underline-offset-4" href={`mailto:${SITE.email}`}>
                  {SITE.email}
                </a>
              </p>
            )}
          </form>
        </div>

        {/* Right open space strictly framing the 3D Signal Beacon */}
        <div className="hidden lg:col-span-3 lg:flex lg:h-full lg:items-end lg:justify-end" aria-hidden="true" />
      </div>

      <Footer />
    </section>
  );
}
