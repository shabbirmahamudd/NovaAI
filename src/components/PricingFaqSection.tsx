import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { FAQ_ITEMS, PRODUCT_INFO } from '../data/watchData';

interface PricingFaqSectionProps {
  onPreOrder: () => void;
}

const INCLUDED_HIGHLIGHTS = [
  'Aerospace-grade Titanium Case & Domed Sapphire Crystal Glass',
  '1.45-inch LTPO AMOLED Display with always-on focus telemetry',
  'Excuse Detector & Bangla/English AI Roast Engine (Study, Office, Desi Mom)',
  'Smart Meeting & Lecture Summarizer with Bio-Focus & Nap Blocker',
  'Up to 12 Days Battery Life + Magnetic Fast Charging Puck in the box',
  'IP68 Water Resistance for monsoon rain, sweat, and daily wear',
] as const;

export function PricingFaqSection({ onPreOrder }: PricingFaqSectionProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [primaryCurrency, setPrimaryCurrency] = useState<'USD' | 'BDT'>('USD');

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="pricing"
      className="border-b border-white/10 bg-[#080A0F] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left 5 Columns: Flagship NW-01 Pricing Card */}
          <div className="rounded-2xl border border-white/15 bg-[#0D1119] p-6 sm:p-8 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#9CC2FF]">
                  {PRODUCT_INFO.company}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-white">
                  {PRODUCT_INFO.productName} — {PRODUCT_INFO.model}
                </h2>
              </div>

              {/* Currency Display Switcher */}
              <div className="inline-flex rounded-lg border border-white/10 bg-[#07090D] p-1">
                <button
                  type="button"
                  onClick={() => setPrimaryCurrency('USD')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    primaryCurrency === 'USD'
                      ? 'bg-[#2F7BFF] text-white'
                      : 'text-[#94A0B2] hover:text-white'
                  }`}
                >
                  USD
                </button>
                <button
                  type="button"
                  onClick={() => setPrimaryCurrency('BDT')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    primaryCurrency === 'BDT'
                      ? 'bg-[#2F7BFF] text-white'
                      : 'text-[#94A0B2] hover:text-white'
                  }`}
                >
                  BDT
                </button>
              </div>
            </div>

            {/* Price Readout */}
            <div className="mt-6 border-y border-white/10 py-5">
              <div className="flex items-baseline gap-3 font-mono tabular-nums">
                <span className="text-4xl font-semibold tracking-tight text-white">
                  {primaryCurrency === 'USD'
                    ? PRODUCT_INFO.priceUsd
                    : PRODUCT_INFO.priceBdt}
                </span>
                <span className="text-base text-[#8B96A8]">
                  /{' '}
                  {primaryCurrency === 'USD'
                    ? PRODUCT_INFO.priceBdt
                    : PRODUCT_INFO.priceUsd}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#94A0B2]">
                First-batch launch edition · Includes magnetic fast charger &amp; graphite sport
                strap
              </p>
            </div>

            {/* Highlights List */}
            <ul className="mt-6 space-y-3">
              {INCLUDED_HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#CBD2DF]"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#2F7BFF]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Battery & Durability Summary Box */}
            <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#080A0F] p-4">
              <div>
                <p className="text-[11px] font-medium text-[#8B96A8]">Battery Life</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-white tabular-nums">
                  Up to 12 Days
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B96A8]">Durability</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-white tabular-nums">
                  Titanium · IP68
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onPreOrder}
              className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#2F7BFF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E66E5] cursor-pointer"
            >
              <span>Reserve Early-Bird Pre-Order</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Right 7 Columns: Interactive FAQ Accordion */}
          <div id="faq" className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-[#9CC2FF]">
              03. Frequently Asked Questions
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Everything you need to know before pre-ordering.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A3AEBE] sm:text-base">
              Clear answers on NW-01 AI voice features, 12-day endurance, iOS &amp; Android
              pairing, IP68 protection, and early-bird reservations.
            </p>

            <div className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0B0E14]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                const panelId = `faq-panel-${idx}`;
                const buttonId = `faq-button-${idx}`;
                return (
                  <div key={item.question}>
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleFaq(idx)}
                        className="flex min-h-[60px] w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-white/[0.02] cursor-pointer"
                      >
                        <span className="font-display text-base font-medium text-white sm:text-lg">
                          {item.question}
                        </span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-[#8B96A8] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#2F7BFF]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    {isOpen && (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        className="px-6 pb-5 text-sm leading-relaxed text-[#A3AEBE]"
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
