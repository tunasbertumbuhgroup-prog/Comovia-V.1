import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, ArrowRight, ShieldAlert, Sparkles, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ConciergeResponse {
  ok: boolean;
  model: string;
  reply: string;
  keyHighlights: string[];
  suggestedActions: Array<{ label: string; path: string }>;
  disclaimer: string;
}

interface Message {
  id: string;
  sender: 'user' | 'concierge';
  text: string;
  highlights?: string[];
  actions?: Array<{ label: string; path: string }>;
  disclaimer?: string;
  timestamp: string;
}

interface AiConciergeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isId?: boolean;
}

export const AiConciergeDrawer: React.FC<AiConciergeDrawerProps> = ({
  isOpen,
  onClose,
  isId = false,
}) => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'concierge',
      text: isId
        ? 'Halo, saya AI Trade Concierge resmi COMOVIA (PT. TUNAS BERTUMBUH GROUP). Saya siap menjawab pertanyaan seputar spesifikasi komoditas ekspor Indonesia (Kopi Muria, Gula Kelapa, VCO, Briket Arang, Kopra), toleransi mutu, pelabuhan muat, dan alur kontrak institusional.'
        : 'Welcome to the official COMOVIA AI Trade Concierge (PT. TUNAS BERTUMBUH GROUP). I am prepared to assist you with Indonesian export commodity specifications, quality tolerances, loading ports, and institutional contract procedures.',
      highlights: [
        'Verified Origin: Mount Muria, Banyumas, Sulawesi',
        'Loading Ports: Tanjung Emas, Surabaya, Bitung',
        'Incoterms: EXW, FOB, CIF',
      ],
      actions: [
        { label: isId ? 'Ajukan RFQ' : 'Submit RFQ', path: '/contact' },
        { label: isId ? 'Lihat Katalog' : 'View Catalog', path: '/commodities' },
      ],
      disclaimer: isId
        ? 'Seluruh komitmen komersial dan kontrak resmi memerlukan persetujuan eksekutif PT. TUNAS BERTUMBUH GROUP.'
        : 'All commercial commitments and contract terms require human executive approval from PT. TUNAS BERTUMBUH GROUP.',
      timestamp: 'Now',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const quickPrompts = isId
    ? [
        'Spesifikasi Kopi Muria SNI Grade 1',
        'Gula Kelapa Mesh 14-18 & Kadar Air',
        'Virgin Coconut Oil Cold Pressed',
        'Briket Tempurung Kelapa Shisha/BBQ',
        'Pelabuhan Muat & Incoterms Ekspor',
      ]
    : [
        'Muria Coffee SNI Grade 1 Specs',
        'Coconut Blossom Sugar 14-18 Mesh',
        'Cold-Pressed Virgin Coconut Oil',
        'Coconut Charcoal Briquettes Export',
        'Loading Ports & Incoterms Options',
      ];

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, loading]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleSend = async (queryText?: string) => {
    const textToSend = (queryText || input).trim();
    if (!textToSend || loading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/concierge/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: textToSend,
          language: isId ? 'id' : 'en',
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as ConciergeResponse;

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: 'concierge',
        text: data.reply || (isId ? 'Terima kasih atas pertanyaan Anda.' : 'Thank you for your inquiry.'),
        highlights: Array.isArray(data.keyHighlights) ? data.keyHighlights : [],
        actions: Array.isArray(data.suggestedActions) ? data.suggestedActions : [],
        disclaimer: data.disclaimer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        sender: 'concierge',
        text: isId
          ? 'Mohon maaf, terjadi kendala saat menghubungi Trade Desk AI. Tim eksekutif PT. Tunas Bertumbuh Group tetap siap dihubungi langsung melalui WhatsApp (+6283176996571) atau Formulir RFQ.'
          : 'We encountered a momentary communication glitch. PT. Tunas Bertumbuh Group executive desk is available via WhatsApp (+6283176996571) or official RFQ submission.',
        actions: [{ label: isId ? 'Buka Formulir RFQ' : 'Open RFQ Form', path: '/contact' }],
        timestamp: 'Now',
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="COMOVIA AI Trade Concierge"
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-sm transition-opacity"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-lg flex-col bg-[#0B1220] text-[#FAF9F6] shadow-2xl border-l border-[#C5A25D]/30">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#070C16] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#6B1D2F] text-[#FAF9F6]">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-base font-semibold tracking-tight text-[#FAF9F6]">
                  COMOVIA Trade Concierge
                </h3>
                <span className="flex items-center gap-1 rounded-sm bg-[#DAC088]/15 px-1.5 py-0.5 text-[10px] font-mono text-[#DAC088]">
                  <Sparkles className="h-2.5 w-2.5" />
                  VERIFIED
                </span>
              </div>
              <p className="text-[11px] text-[#A1A1AA]">
                PT. TUNAS BERTUMBUH GROUP · Institutional Desk
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Concierge"
            className="rounded-sm p-1.5 text-[#A1A1AA] hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Prompts Carousel */}
        <div className="border-b border-white/10 bg-[#0B1220] px-4 py-2.5 overflow-x-auto">
          <div className="flex gap-2">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                disabled={loading}
                className="shrink-0 rounded-sm border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-[#CBD5E1] hover:border-[#DAC088] hover:bg-white/10 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Message Stream */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((m) => {
            const isUser = m.sender === 'user';
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-sm p-3.5 sm:p-4 text-xs sm:text-[13px] leading-relaxed ${
                    isUser
                      ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                      : 'border border-white/10 bg-[#161B26] text-[#FAF9F6]'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>

                  {/* Highlights */}
                  {m.highlights && m.highlights.length > 0 && (
                    <div className="mt-3 border-t border-white/10 pt-2.5">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#DAC088] block mb-1">
                        {isId ? 'Poin Kunci Terverifikasi:' : 'Verified Key Points:'}
                      </span>
                      <ul className="space-y-1">
                        {m.highlights.map((h, idx) => (
                          <li key={idx} className="flex items-center gap-1.5 text-[11px] text-[#CBD5E1]">
                            <span className="h-1 w-1 rounded-full bg-[#DAC088]" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Actions */}
                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-2.5">
                      {m.actions.map((act) => (
                        <button
                          key={act.label}
                          type="button"
                          onClick={() => {
                            onClose();
                            navigate(act.path);
                          }}
                          className="inline-flex items-center gap-1 rounded-sm bg-[#DAC088] px-2.5 py-1 text-[11px] font-semibold text-[#0B1220] hover:bg-[#C5A25D] transition-colors"
                        >
                          <span>{act.label}</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Disclaimer */}
                  {m.disclaimer && (
                    <div className="mt-2.5 flex items-start gap-1.5 text-[10px] text-[#A1A1AA] italic">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#DAC088]" />
                      <span>{m.disclaimer}</span>
                    </div>
                  )}
                </div>
                <span className="mt-1 text-[10px] text-[#71717A] px-1">{m.timestamp}</span>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#DAC088]">
              <div className="flex space-x-1">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#DAC088]" />
                <span className="h-1.5 w-1.5 animate-bounce [animation-delay:0.2s] rounded-full bg-[#DAC088]" />
                <span className="h-1.5 w-1.5 animate-bounce [animation-delay:0.4s] rounded-full bg-[#DAC088]" />
              </div>
              <span className="font-mono text-[11px]">
                {isId ? 'Trade Desk sedang memproses...' : 'Trade Desk analyzing facts...'}
              </span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="border-t border-white/10 bg-[#070C16] p-3 sm:p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isId
                  ? 'Tanyakan komoditas, toleransi mutu, atau alur RFQ...'
                  : 'Ask about commodity specs, moisture tolerance, or RFQ...'
              }
              aria-label="Inquiry message"
              disabled={loading}
              className="flex-1 rounded-sm border border-white/15 bg-[#0B1220] px-3.5 py-2.5 text-xs text-[#FAF9F6] placeholder:text-[#71717A] focus:border-[#DAC088] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send inquiry"
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm bg-[#6B1D2F] text-white hover:bg-[#87263C] disabled:opacity-50 transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-2 flex items-center justify-between text-[10px] text-[#71717A]">
            <span className="flex items-center gap-1">
              <Building2 className="h-3 w-3" />
              PT. Tunas Bertumbuh Group
            </span>
            <span>Zero Hallucination Policy</span>
          </div>
        </div>
      </div>
    </div>
  );
};
