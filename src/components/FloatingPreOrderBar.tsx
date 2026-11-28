import { ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { PRODUCT_INFO } from '../data/watchData';

interface FloatingPreOrderBarProps {
  onPreOrder: () => void;
}

export function FloatingPreOrderBar({ onPreOrder }: FloatingPreOrderBarProps) {
  const [visible, setVisible] = useState(false);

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
      setVisible(pastHero && !nearRegister);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6"
        >
          <button
            type="button"
            onClick={onPreOrder}
            className="group inline-flex h-11 items-center gap-2.5 rounded-xl border border-[#2F7BFF]/60 bg-[#0E131D]/90 px-4 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-md transition-colors hover:bg-[#2F7BFF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="font-mono tabular-nums text-[#9CC2FF] group-hover:text-white">
              {PRODUCT_INFO.priceUsd}
            </span>
            <span>Pre-Order NW-01</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
