import { ArrowRight, Check, ChevronDown, Package, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { BOX_CONTENTS, FAQ_ITEMS, PRODUCT_INFO } from '../data/watchData';

interface PricingFaqSectionProps {
  onPreOrder: () => void;
  onTrackOrder?: () => void;
  onAskAi?: () => void;
}

const INCLUDED_HIGHLIGHTS = [
  'Aerospace-grade Titanium Case & Domed Sapphire Crystal Glass',
  '1.45-inch LTPO AMOLED Display with always-on focus telemetry',
  'Excuse Detector & Bangla/English AI Roast Engine (Study, Office, Desi Mom)',
  'Smart Meeting & Lecture Summarizer with Bio-Focus & Nap Blocker',
  'Up to 12 Days Battery Life + Magnetic Fast Charging Puck',
  'IP68 Water Resistance for monsoon rain, sweat, and daily wear',
] as const;

const FAQ_TOPICS = [
  'All',
  'AI Features',
  'Hardware & Battery',
  'Compatibility',
  'Ordering',
] as const;

export function PricingFaqSection({
  onPreOrder,
  onTrackOrder,
  onAskAi,
}: PricingFaqSectionProps) {
  const [openFaqQuestion, setOpenFaqQuestion] = useState<string | null>(
    FAQ_ITEMS[0].question
  );
  const [primaryCurrency, setPrimaryCurrency] = useState<'USD' | 'BDT'>('USD');
  const [faqTopic, setFaqTopic] = useState<(typeof FAQ_TOPICS)[number]>('All');
  const [faqSearch, setFaqSearch] = useState('');

  const filteredFaq = FAQ_ITEMS.filter((item) => {
    const matchesTopic = faqTopic === 'All' || item.topic === faqTopic;
    const query = faqSearch.trim().toLowerCase();
    const matchesQuery =
      !query ||
      item.question.toLowerCase().includes(query) ||
      item.answer.toLowerCase().includes(query);
    return matchesTopic && matchesQuery;
  });

  const toggleFaq = (question: string) => {
    setOpenFaqQuestion((prev) => (prev === question ? null : question));
  };

  return (
    <section
      id="pricing"
      className="relative overflow-hidden border-b border-white/[0.08] bg-gradient-to-b from-[#060912] via-[#0B162D] to-[#05080F] py-20 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-1/4 h-[440px] w-[540px] rounded-full bg-gradient-to-bl from-[#1D4ED8]/18 via-[#1E3A8A]/14 to-transparent blur-[140px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left 5 Columns: Flagship NW-01 Pricing Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-70px' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#11203E] via-[#0B152A] to-[#060A14] p-6 shadow-2xl shadow-blue-950/35 sm:p-8 lg:col-span-5"
          >
            {/* Subtle top luminous gradient accent edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#38BDF8] via-[#3B82F6] to-[#6366F1]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#93C5FD]">
                  {PRODUCT_INFO.company}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#F8FAFC]">
                  {PRODUCT_INFO.productName} — {PRODUCT_INFO.model}
                </h2>
              </div>

              {/* Currency Display Switcher */}
              <div className="inline-flex rounded-lg border border-white/10 bg-[#0A0F1A] p-1">
                <button
                  type="button"
                  onClick={() => setPrimaryCurrency('USD')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    primaryCurrency === 'USD'
                      ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white'
                      : 'text-[#9EB0C7] hover:text-white'
                  }`}
                >
                  USD
                </button>
                <button
                  type="button"
                  onClick={() => setPrimaryCurrency('BDT')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    primaryCurrency === 'BDT'
                      ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white'
                      : 'text-[#9EB0C7] hover:text-white'
                  }`}
                >
                  BDT
                </button>
              </div>
            </div>

            {/* Price Readout */}
            <div className="mt-6 border-y border-white/10 py-5">
              <div className="flex items-baseline gap-3 font-mono tabular-nums">
                <span className="bg-gradient-to-r from-[#F8FAFC] to-[#BAE6FD] bg-clip-text text-4xl font-semibold tracking-tight text-transparent">
                  {primaryCurrency === 'USD'
                    ? PRODUCT_INFO.priceUsd
                    : PRODUCT_INFO.priceBdt}
                </span>
                <span className="text-base text-[#94A3B8]">
                  /{' '}
                  {primaryCurrency === 'USD'
                    ? PRODUCT_INFO.priceBdt
                    : PRODUCT_INFO.priceUsd}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#9EB0C7]">
                First-batch launch edition · No upfront charge on registration
              </p>
            </div>

            {/* Highlights List */}
            <ul className="mt-6 space-y-3">
              {INCLUDED_HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#CBD5E1]"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* What's in the Box */}
            <div className="mt-6 rounded-xl border border-white/10 bg-[#0B101C]/90 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                <Package className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
                <span>In the Box</span>
              </div>
              <ul className="mt-2.5 grid grid-cols-1 gap-1.5 text-xs text-[#B2C0D4]">
                {BOX_CONTENTS.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={onPreOrder}
              className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition-all hover:brightness-110 cursor-pointer"
            >
              <span>Order Now — NW-01</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            {onTrackOrder && (
              <button
                type="button"
                onClick={onTrackOrder}
                className="mt-3 flex w-full items-center justify-center py-1.5 text-xs font-medium text-[#93C5FD] transition-colors hover:text-white cursor-pointer"
              >
                Already ordered? Track your order status
              </button>
            )}
          </motion.div>

          {/* Right 7 Columns: Searchable Interactive FAQ Accordion */}
          <motion.div
            id="faq"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-70px' }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#93C5FD]">
                  03. Frequently Asked Questions
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#F8FAFC] sm:text-4xl">
                  Everything you need to know before pre-ordering.
                </h2>
              </div>
              {onAskAi && (
                <button
                  type="button"
                  onClick={onAskAi}
                  className="self-start text-xs font-semibold text-[#93C5FD] transition-colors hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Have a custom question? Ask AI Guide
                </button>
              )}
            </div>

            {/* Search & Topic Filters */}
            <div className="mt-6 space-y-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7C8BA1]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={faqSearch}
                  onChange={(e) => setFaqSearch(e.target.value)}
                  placeholder="Search questions (e.g., battery, iPhone, Bangla, IP68)..."
                  aria-label="Search frequently asked questions"
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#0D131F] pr-4 pl-10 text-sm text-white placeholder:text-[#7C8BA1] focus:border-[#60A5FA] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {FAQ_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setFaqTopic(topic)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      faqTopic === topic
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white'
                        : 'border border-white/10 bg-[#0E1421] text-[#9EB0C7] hover:text-white'
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 divide-y divide-white/[0.08] rounded-2xl border border-white/10 bg-gradient-to-b from-[#0E1930]/90 via-[#091122]/95 to-[#060A14]/98">
              {filteredFaq.length > 0 ? (
                filteredFaq.map((item, idx) => {
                  const isOpen = openFaqQuestion === item.question;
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
                          onClick={() => toggleFaq(item.question)}
                          className="flex min-h-[60px] w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-white/[0.025] cursor-pointer"
                        >
                          <div>
                            <span className="block text-[11px] font-medium text-[#93C5FD]">
                              {item.topic}
                            </span>
                            <span className="mt-0.5 block font-display text-base font-medium text-[#F8FAFC] sm:text-lg">
                              {item.question}
                            </span>
                          </div>
                          <ChevronDown
                            className={`h-5 w-5 shrink-0 text-[#94A3B8] transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#60A5FA]' : ''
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
                          className="px-6 pb-5 text-sm leading-relaxed text-[#B2C0D4]"
                        >
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="px-6 py-8 text-center">
                  <p className="text-sm text-[#9EB0C7]">
                    No FAQ matched &ldquo;{faqSearch}&rdquo;.
                  </p>
                  {onAskAi && (
                    <button
                      type="button"
                      onClick={onAskAi}
                      className="mt-3 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-4 py-2 text-xs font-semibold text-white transition-all hover:brightness-110 cursor-pointer"
                    >
                      Ask NovaWatch AI Assistant Instead
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
