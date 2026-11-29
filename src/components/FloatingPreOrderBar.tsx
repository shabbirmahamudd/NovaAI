import { ArrowUpRight, MessageSquare } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PRODUCT_INFO } from '../data/watchData';

interface FloatingPreOrderBarProps {
  onPreOrder: () => void;
  onOpenChat: () => void;
  isChatOpen: boolean;
}

export function FloatingPreOrderBar({
  onPreOrder,
  onOpenChat,
  isChatOpen,
}: FloatingPreOrderBarProps) {
  const [showPreOrder, setShowPreOrder] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const heroEl = document.getElementById('hero');
      const registerEl = document.getElementById('register');
      const pastHero = heroEl
        ? heroEl.getBoundingClientRect().bottom < 120
        : window.scrollY > 520;
      const nearRegister = registerEl
        ? registerEl.getBoundingClientRect().top < window.innerHeight - 80
        : false;
      setShowPreOrder(pastHero && !nearRegister);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, []);

  if (isChatOpen) return null;

  return (
    <div className="fixed right-4 bottom-4 z-40 flex items-center gap-2 sm:right-6 sm:bottom-6">
      {showPreOrder && (
        <button
          type="button"
          onClick={onPreOrder}
          className="group hidden h-11 items-center gap-2 rounded-xl border border-white/15 bg-gradient-to-b from-[#172136]/95 to-[#0E1422]/95 px-4 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-md transition-colors hover:border-[#60A5FA]/50 whitespace-nowrap shrink-0 sm:inline-flex cursor-pointer"
        >
          <span className="font-mono tabular-nums text-[#93C5FD]">
            {PRODUCT_INFO.priceUsd}
          </span>
          <span>Pre-Order</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>
      )}

      <button
        type="button"
        onClick={onOpenChat}
        aria-label="Open NovaWatch AI Assistant"
        className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] px-4 py-2 text-xs font-semibold text-white shadow-xl shadow-blue-950/40 transition-all hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Ask AI Guide</span>
      </button>
    </div>
  );
}
