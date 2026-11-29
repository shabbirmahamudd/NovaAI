import {
  AlertCircle,
  Bot,
  RefreshCw,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CHAT_SUGGESTIONS, PRODUCT_INFO } from '../data/watchData';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface WatchConciergeChatProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: `Hello. I am the NovaWatch Assistant for ${PRODUCT_INFO.productName} (${PRODUCT_INFO.model}). Ask me anything about specs, the Bangla/English AI Roast modes, 12-day battery endurance, or early-bird registration—in English or বাংলা.`,
};

function buildStaticProductReply(question: string): string {
  const q = question.toLowerCase();
  const isBangla = /[\u0980-\u09FF]/.test(question) || q.includes('bangla');

  if (q.includes('battery') || q.includes('charge') || q.includes('ব্যাটারি') || q.includes('চার্জ')) {
    return isBangla
      ? '**NovaWatch AI (NW-01)** একবার চার্জে সাধারণ ব্যবহারে **১২ দিন পর্যন্ত ব্যাটারি লাইফ** দেয়। এর সাথে থাকা **Magnetic Fast Charger** মাত্র ~৩৫ মিনিটে ০ থেকে ৮০% চার্জ করে ফেলে।'
      : '**NovaWatch AI (NW-01)** delivers **up to 12 days of battery life** under typical AI + biometric use, and the included **Magnetic Fast Charging puck** restores 0–80% in roughly 35 minutes.';
  }

  if (q.includes('study') || q.includes('mom') || q.includes('office') || q.includes('mode') || q.includes('roast') || q.includes('মোড')) {
    return isBangla
      ? 'NW-01 এ ৩টি মজার AI মোড রয়েছে:\n· **Study Mode**: পড়াশোনা বাদ দিয়ে ফোন স্ক্রল করলে ধরবে ও বাংলা/ইংরেজিতে রোস্ট করবে।\n· **Office Meeting Mode**: মিটিংয়ে ঝিমুনি ধরলে সতর্ক করবে ও মূল পয়েন্টের ৩-বুলেট সামারি তৈরি করবে।\n· **Desi Mom Mode**: রাত জেগে ফোন টিপলে একদম মায়ের মতো কড়া রিয়েলিটি চেক দেবে।'
      : 'NW-01 includes three AI modes:\n· **Study Mode**: Detects doomscrolling/desk idling and fires witty study reality checks.\n· **Office Meeting Mode**: Catches focus dips while summarizing meetings into 3 crisp bullets.\n· **Desi Mom Mode**: Classic bilingual household accountability when you procrastinate late at night.';
  }

  if (q.includes('iphone') || q.includes('android') || q.includes('water') || q.includes('ip68') || q.includes('titanium') || q.includes('amoled')) {
    return isBangla
      ? 'হ্যাঁ, **NovaWatch AI (NW-01)** Bluetooth 5.3 দিয়ে **Android (10+)** এবং **iPhone (iOS 15+)** উভয়ের সাথেই চলে। এতে রয়েছে **Aerospace-grade Titanium Case**, **Domed Sapphire Crystal Glass**, **1.45" LTPO AMOLED** ডিসপ্লে এবং **IP68 Water Resistance**।'
      : 'Yes! **NovaWatch AI (NW-01)** pairs via Bluetooth 5.3 with both **Android 10+** and **iOS 15+**. Hardware highlights include an **Aerospace-grade Titanium Case**, **Domed Sapphire Crystal Glass**, **1.45-inch LTPO AMOLED** display, and **IP68 Water Resistance**.';
  }

  if (q.includes('price') || q.includes('order') || q.includes('dam') || q.includes('দাম') || q.includes('অর্ডার') || q.includes('bkash') || q.includes('nagad')) {
    return isBangla
      ? '**NovaWatch AI (NW-01)** এর লঞ্চ মূল্য **$149 / ৳17,500**। উপরের **Pre-Order Now** বাটনে ক্লিক করে Cash on Delivery, bKash, Nagad বা Rocket-এ স্টেপ-বাই-স্টেপ অর্ডার দিতে পারবেন।'
      : '**NovaWatch AI (Model NW-01)** launches at **$149 / ৳17,500**. Click **Pre-Order Now** to place an order step-by-step via Cash on Delivery, bKash, Nagad, Rocket, or Card invoice.';
  }

  return isBangla
    ? '**NovaWatch AI (NW-01)** — NovaTech Wearables Ltd. এর ফ্ল্যাগশিপ AI স্মার্টওয়াচ (**$149 / ৳17,500**)। এতে রয়েছে Aerospace Titanium Case, 1.45" LTPO AMOLED ডিসপ্লে, ১২ দিনের ব্যাটারি, IP68 ওয়াটার রেজিস্ট্যান্স, এবং Study / Office Meeting / Desi Mom AI মোড।'
    : '**NovaWatch AI (Model NW-01)** by NovaTech Wearables Ltd. (**$149 / ৳17,500**) combines an **Aerospace-grade Titanium Case**, **1.45" LTPO AMOLED** display, **12-day battery**, **IP68 water resistance**, Smart Meeting Summarizer, and bilingual Bangla/English AI Roast Modes. Try the live AI Simulator section or click **Pre-Order Now**!';
}

export function WatchConciergeChat({
  isOpen,
  onClose,
  onNavigate,
}: WatchConciergeChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (rawText: string, isRetry = false) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    setLastFailedPrompt(null);

    const baseMessages = isRetry
      ? messages.filter((m, idx) => !(idx === messages.length - 1 && m.role === 'user'))
      : messages;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const assistantId = `assistant-${Date.now() + 1}`;
    const nextMessages = [...baseMessages, userMsg];
    setMessages(nextMessages);
    if (!isRetry) setInput('');
    setLoading(true);

    try {
      const historyPayload = baseMessages
        .filter((m) => m.id !== 'welcome' && m.text.trim().length > 0)
        .map((m) => ({ role: m.role, text: m.text }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          stream: true,
        }),
      });

      const contentType = response.headers.get('content-type') || '';

      // Graceful static-host fallback (e.g. GitHub Pages without Node backend)
      if (
        response.status === 404 ||
        response.status === 405 ||
        contentType.includes('text/html')
      ) {
        setMessages((prev) => [
          ...prev,
          { id: assistantId, role: 'assistant', text: buildStaticProductReply(trimmed) },
        ]);
        return;
      }

      if (!response.ok || contentType.includes('application/json')) {
        let errorText = 'Unable to get a response from the NovaWatch Assistant.';
        try {
          const data = await response.json();
          if (data?.ok && data?.reply) {
            setMessages((prev) => [
              ...prev,
              { id: assistantId, role: 'assistant', text: String(data.reply) },
            ]);
            return;
          }
          if (data?.error) errorText = String(data.error);
        } catch {
          // Non-JSON response body
        }
        setErrorMsg(errorText);
        setLastFailedPrompt(trimmed);
        return;
      }

      if (!response.body) {
        setErrorMsg('Assistant stream did not open. Please try again.');
        setLastFailedPrompt(trimmed);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';
      let streamError: string | null = null;
      let assistantAdded = false;

      const processBlock = (block: string) => {
        const lines = block.split('\n');
        let eventType = 'message';
        const dataLines: string[] = [];

        for (const line of lines) {
          if (line.startsWith('event:')) {
            eventType = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            dataLines.push(line.slice(5).trim());
          }
        }

        if (dataLines.length === 0) return;
        const payloadText = dataLines.join('\n');

        try {
          const parsed = JSON.parse(payloadText) as { text?: string; error?: string };
          if (eventType === 'chunk' && typeof parsed.text === 'string') {
            accumulated += parsed.text;
            if (!assistantAdded) {
              assistantAdded = true;
              setMessages((prev) => [
                ...prev,
                { id: assistantId, role: 'assistant', text: accumulated },
              ]);
            } else {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, text: accumulated } : m
                )
              );
            }
          } else if (eventType === 'error' && parsed.error) {
            streamError = parsed.error;
          }
        } catch {
          // Ignore malformed keep-alive or partial frame
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let boundary = buffer.indexOf('\n\n');
        while (boundary !== -1) {
          const block = buffer.slice(0, boundary).trim();
          buffer = buffer.slice(boundary + 2);
          if (block) processBlock(block);
          boundary = buffer.indexOf('\n\n');
        }
      }

      if (buffer.trim()) {
        processBlock(buffer.trim());
      }

      if (streamError) {
        setErrorMsg(streamError);
        setLastFailedPrompt(trimmed);
      } else if (!accumulated.trim()) {
        setErrorMsg('The assistant returned an empty response. Please try asking again.');
        setLastFailedPrompt(trimmed);
      }
    } catch {
      setErrorMsg('Connection error while contacting the assistant. Please try again.');
      setLastFailedPrompt(trimmed);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([WELCOME_MESSAGE]);
    setErrorMsg(null);
    setLastFailedPrompt(null);
    setInput('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          aria-label="NovaWatch AI Product Assistant"
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.97 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="fixed right-4 bottom-4 z-50 flex h-[540px] max-h-[82vh] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-[#141D2F] to-[#0C111C] shadow-2xl shadow-blue-950/40 sm:right-6 sm:bottom-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#172238] to-[#111929] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563EB]/25 to-[#6366F1]/25 text-[#93C5FD]">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
                  NovaWatch Assistant
                </h2>
                <p className="text-[11px] text-[#9EB0C7]">
                  {PRODUCT_INFO.model} Product Guide · EN &amp; বাংলা
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Clear conversation"
                aria-label="Reset conversation"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#94A0B2] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onClose}
                title="Close assistant"
                aria-label="Close assistant"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#94A0B2] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Quick Jump Strip */}
          <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#080B10] px-4 py-2 text-[11px]">
            <span className="text-[#8B96A8]">Quick jump:</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onNavigate('simulator');
                  onClose();
                }}
                className="font-medium text-[#9CC2FF] transition-colors hover:text-white cursor-pointer"
              >
                AI Simulator
              </button>
              <span aria-hidden="true" className="text-[#3E4756]">
                ·
              </span>
              <button
                type="button"
                onClick={() => {
                  onNavigate('register');
                  onClose();
                }}
                className="font-medium text-[#9CC2FF] transition-colors hover:text-white cursor-pointer"
              >
                Pre-Order Form
              </button>
            </div>
          </div>

          {/* Messages Feed */}
          <div
            ref={scrollContainerRef}
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
          >
            {messages.map((msg) => {
              const parts = msg.text.split(/(\*\*[^*]+\*\*)/g);
              return (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[86%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap sm:text-[13px] ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white'
                        : 'border border-white/10 bg-[#141D2E] text-[#E2E8F0]'
                    }`}
                  >
                    {parts.map((part, idx) =>
                      part.startsWith('**') && part.endsWith('**') ? (
                        <strong key={idx} className="font-semibold text-white">
                          {part.slice(2, -2)}
                        </strong>
                      ) : (
                        <span key={idx}>{part}</span>
                      )
                    )}
                  </div>
                </div>
              );
            })}

            {/* Suggested Starter Prompts when fresh */}
            {messages.length === 1 && !loading && (
              <div className="pt-1">
                <p className="mb-2 text-[11px] font-medium text-[#8B96A8]">
                  Suggested questions
                </p>
                <div className="flex flex-col gap-1.5">
                  {CHAT_SUGGESTIONS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="rounded-lg border border-white/10 bg-[#0D1119] px-3 py-2 text-left text-xs text-[#CBD2DF] transition-colors hover:border-[#2F7BFF]/60 hover:bg-[#121826] hover:text-white cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loading && messages[messages.length - 1]?.role === 'user' && (
              <div className="flex justify-start">
                <div className="rounded-xl border border-white/10 bg-[#121722] px-3.5 py-2.5 text-xs text-[#94A0B2]">
                  Thinking...
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex flex-col gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    onClick={() => void sendMessage(lastFailedPrompt, true)}
                    className="inline-flex items-center gap-1.5 self-start rounded-md border border-red-400/30 bg-red-500/15 px-2.5 py-1 text-[11px] font-medium text-red-100 transition-colors hover:bg-red-500/25 cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    <span>Retry question</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-white/10 bg-[#101726] p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about NW-01 specs, modes, or ordering..."
              aria-label="Ask NovaWatch Assistant"
              disabled={loading}
              className="h-10 flex-1 rounded-lg border border-white/15 bg-[#0A0F1A] px-3 text-xs text-white placeholder:text-[#7C8BA1] focus:border-[#60A5FA] focus:outline-none disabled:opacity-60 sm:text-sm"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white transition-all hover:brightness-110 disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
