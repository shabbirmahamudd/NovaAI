import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  onPreOrder: () => void;
}

const NAV_ITEMS = [
  { label: 'Capabilities', id: 'features' },
  { label: 'AI Simulator', id: 'simulator' },
  { label: 'Pricing & FAQ', id: 'pricing' },
  { label: 'Register', id: 'register' },
] as const;

export function Navbar({ onNavigate, onPreOrder }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<string>('hero');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ['hero', 'features', 'simulator', 'pricing', 'faq', 'register'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#0B0F17]/85 backdrop-blur-xl border-b border-white/[0.08]'
          : 'bg-[#0B0F17]/65 backdrop-blur-md border-b border-white/[0.05]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('hero');
          }}
          className="font-display text-lg font-semibold tracking-tight bg-gradient-to-r from-[#F8FAFC] to-[#93C5FD] bg-clip-text text-transparent whitespace-nowrap shrink-0"
        >
          NovaWatch
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`group relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#F8FAFC]' : 'text-[#A8B4C6] hover:text-[#F8FAFC]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left rounded-full bg-gradient-to-r from-[#38BDF8] to-[#6366F1] transition-transform duration-150 ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onPreOrder}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-sm shadow-blue-950/50 transition-all duration-150 hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Pre-Order · $149
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-[#121926] text-white transition-colors hover:border-white/25 md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Gradient Scroll Progress Hairline */}
      <div aria-hidden="true" className="h-[2px] w-full bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-[#38BDF8] via-[#3B82F6] to-[#6366F1] transition-[width] duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-white/10 bg-[#0F1522] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors hover:bg-white/5 hover:text-white ${
                  activeSection === item.id ? 'bg-white/5 text-white' : 'text-[#CBD5E1]'
                }`}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onPreOrder();
              }}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 cursor-pointer"
            >
              Pre-Order Now · $149 / ৳17,500
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
