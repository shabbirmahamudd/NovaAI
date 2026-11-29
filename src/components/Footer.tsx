import { ArrowUp, Lock, MessageSquare } from 'lucide-react';
import { PRODUCT_INFO } from '../data/watchData';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onPreOrder: () => void;
  onTrackOrder: () => void;
  onOpenChat: () => void;
  onOpenAdmin: () => void;
}

const EXPLORE_LINKS = [
  { label: 'Overview', id: 'hero' },
  { label: 'Capabilities', id: 'features' },
  { label: 'AI Simulator', id: 'simulator' },
  { label: 'Pricing & FAQ', id: 'pricing' },
  { label: 'Early-Bird Registration', id: 'register' },
] as const;

const FOCUS_LINKS = [
  { label: 'Excuse Detector & Roast Engine', id: 'features' },
  { label: 'Meeting & Lecture Summarizer', id: 'features' },
  { label: 'Study, Office & Desi Mom Modes', id: 'simulator' },
  { label: 'Frequently Asked Questions', id: 'faq' },
] as const;

export function Footer({
  onNavigate,
  onPreOrder,
  onTrackOrder,
  onOpenChat,
  onOpenAdmin,
}: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-gradient-to-b from-[#0C121E] via-[#090E17] to-[#070A11] pt-14 pb-10">
      {/* Top luminous gradient hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#60A5FA]/50 to-transparent"
      />

      {/* Soft ambient sapphire glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/2 h-[320px] w-[620px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#2563EB]/10 via-[#38BDF8]/8 to-[#6366F1]/10 blur-[130px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Closing Interactive Bar */}
        <div className="mb-12 flex flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-gradient-to-r from-[#141E32]/90 via-[#17233B]/90 to-[#121A2C]/90 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wide text-[#93C5FD]">
              {PRODUCT_INFO.company}
            </p>
            <h2 className="mt-1.5 font-display text-xl font-semibold text-[#F8FAFC] sm:text-2xl">
              Need help choosing a mode or checking specs?
            </h2>
            <p className="mt-1.5 text-sm text-[#B2C0D4]">
              Ask the bilingual NovaWatch Assistant or jump directly to the NW-01 priority batch
              form.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/15 bg-[#0C1320] px-4 py-2 text-xs font-semibold text-[#E2E8F0] transition-colors hover:border-[#60A5FA]/50 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
              <span>Open AI Guide</span>
            </button>

            <button
              type="button"
              onClick={onTrackOrder}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-white/15 bg-[#0C1320] px-4 py-2 text-xs font-semibold text-[#CBD5E1] transition-colors hover:border-white/30 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Track Order
            </button>

            <button
              type="button"
              onClick={onPreOrder}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] px-5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-950/40 transition-all hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Pre-Order NW-01
            </button>
          </div>
        </div>

        {/* Structured 4-Column Footer Navigation */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('hero');
              }}
              className="inline-block font-display text-2xl font-semibold tracking-tight bg-gradient-to-r from-[#F8FAFC] via-[#E2E8F0] to-[#93C5FD] bg-clip-text text-transparent"
            >
              NovaWatch
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#9EB0C7]">
              Designed by {PRODUCT_INFO.company} to pair aerospace-grade titanium hardware with
              bilingual Bangla &amp; English focus intelligence.
            </p>
            <p className="mt-4 font-mono text-xs text-[#CBD5E1] tabular-nums">
              {PRODUCT_INFO.productName} · {PRODUCT_INFO.model} · {PRODUCT_INFO.priceCombined}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#F8FAFC]">Navigation</h3>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.id);
                    }}
                    className="text-sm text-[#9EB0C7] transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 flex flex-col justify-between gap-6">
            <div>
              <h3 className="text-xs font-semibold tracking-wide text-[#F8FAFC]">
                Product Highlights
              </h3>
              <ul className="mt-4 space-y-2.5">
                {FOCUS_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      href={`#${link.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(link.id);
                      }}
                      className="text-sm text-[#9EB0C7] transition-colors hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Quiet Bottom Legal & Back to Top Row */}
        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-[#8494AA] sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span>
              &copy; {new Date().getFullYear()} {PRODUCT_INFO.company}
            </span>
            <span aria-hidden="true">·</span>
            <span>All rights reserved</span>
            <span aria-hidden="true">·</span>
            <span>Titanium · Sapphire Crystal · IP68</span>
          </div>

          <div className="flex items-center gap-4 self-start sm:self-auto">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6F8097] transition-colors hover:text-[#CBD5E1] cursor-pointer"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Admin</span>
            </button>

            <span aria-hidden="true" className="text-[#3E4B5E]">
              ·
            </span>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9EB0C7] transition-colors hover:text-white cursor-pointer"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
