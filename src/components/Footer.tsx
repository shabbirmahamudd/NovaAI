import { PRODUCT_INFO } from '../data/watchData';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

const FOOTER_LINKS = [
  { label: 'Overview', id: 'hero' },
  { label: 'Capabilities', id: 'features' },
  { label: 'AI Simulator', id: 'simulator' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'FAQ', id: 'faq' },
  { label: 'Registration', id: 'register' },
] as const;

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#050608] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-sm">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('hero');
              }}
              className="font-display text-lg font-semibold tracking-tight text-white"
            >
              NovaWatch
            </a>
            <p className="mt-2 text-sm leading-relaxed text-[#94A0B2]">
              {PRODUCT_INFO.company} — Hardware &amp; applied AI wearables built for focus,
              bilingual accountability, and everyday endurance.
            </p>
            <p className="mt-3 font-mono text-xs text-[#CBD2DF] tabular-nums">
              {PRODUCT_INFO.productName} ({PRODUCT_INFO.model}) · {PRODUCT_INFO.priceCombined}
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.id);
                }}
                className="text-sm text-[#94A0B2] transition-colors hover:text-white whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#7D8798] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} {PRODUCT_INFO.company}. All rights reserved.</p>
          <p>
            Model {PRODUCT_INFO.model} · Aerospace Titanium · Sapphire Crystal · IP68
          </p>
        </div>
      </div>
    </footer>
  );
}
