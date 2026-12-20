import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  Lock,
  ArrowRight,
  Loader2,
  MessageSquare,
} from 'lucide-react';
import { aiApi } from '../../services/api';
import { AiRecommendedProduct, AiStylistMessage } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { formatRupiah, getFullImageUrl } from '../../utils/formatters';

const QUICK_PROMPTS = [
  'Rekomendasi outfit streetwear hitam',
  'Outfit casual di bawah 500rb',
  'Berapa tarif ongkos kirim?',
];

const INITIAL_MESSAGE: AiStylistMessage = {
  role: 'model',
  text: 'Halo! Saya **FORME AI Stylist**. Ceritakan gaya, acara, warna, atau budget yang Anda cari—saya akan bantu carikan koleksi terbaik yang ready stock.',
};

function renderFormattedText(text: string): React.ReactNode {
  return text.split('\n').map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={partIdx} className="font-semibold">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code
                key={partIdx}
                className="px-1 py-0.5 bg-neutral-200/70 rounded text-[11px] font-mono"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return <React.Fragment key={partIdx}>{part}</React.Fragment>;
        })}
        {lineIdx < text.split('\n').length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export const AiStylistWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<AiStylistMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [aiModeLabel, setAiModeLabel] = useState<string>('Powered by Gemini');

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const productMatch = location.pathname.match(/^\/products\/([^/]+)$/);
  const currentProductSlug = productMatch ? decodeURIComponent(productMatch[1]) : undefined;

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isSending]);

  const handleProductClick = (product: AiRecommendedProduct) => {
    setIsOpen(false);
    if (!isAuthenticated) {
      navigate(`/login?redirect=/products/${product.slug}`);
    } else {
      navigate(`/products/${product.slug}`);
    }
  };

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || isSending) return;

    const userMsg: AiStylistMessage = { role: 'user', text: trimmed };
    const historyForApi = messages
      .filter((m, idx) => idx > 0 || m.role === 'user')
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsSending(true);

    try {
      const res = await aiApi.chat({
        message: trimmed,
        history: historyForApi,
        currentProductSlug,
      });

      const payload = res.data;
      setAiModeLabel(
        payload.aiConfigured
          ? `Gemini (${payload.model || 'Flash'})`
          : 'Mode Pencarian Katalog',
      );

      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: payload.reply,
          recommendedProducts: payload.recommendedProducts || [],
          aiConfigured: payload.aiConfigured,
        },
      ]);
    } catch (error: any) {
      const errorMsg =
        error?.response?.data?.message ||
        'Maaf, asisten AI sedang sibuk. Silakan coba beberapa saat lagi.';
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: errorMsg,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setAiModeLabel('Powered by Gemini');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {/* Chat Panel */}
      {isOpen && (
        <div className="mb-3 w-[350px] sm:w-[400px] max-w-[calc(100vw-2.5rem)] h-[540px] max-h-[calc(100vh-7rem)] bg-white border border-forme-border shadow-2xl rounded-sm flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="px-4 py-3.5 bg-forme-primary text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-sm bg-white/10 flex items-center justify-center">
                <Sparkles size={16} className="text-white" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-xs uppercase tracking-widest leading-tight">
                  FORME AI Stylist
                </h3>
                <p className="text-[10px] text-neutral-300 tracking-wide">{aiModeLabel}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Mulai percakapan baru"
                className="p-1.5 text-neutral-300 hover:text-white transition-colors"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Tutup chat"
                className="p-1.5 text-neutral-300 hover:text-white transition-colors"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] px-3.5 py-2.5 rounded-sm text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-forme-primary text-white'
                      : 'bg-neutral-50 border border-forme-border text-forme-text-primary'
                  }`}
                >
                  {renderFormattedText(msg.text)}
                </div>

                {/* Recommended Product Cards */}
                {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                  <div className="mt-2.5 w-full space-y-2">
                    {msg.recommendedProducts.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => handleProductClick(product)}
                        className="w-full text-left flex items-center gap-3 p-2 bg-white border border-forme-border hover:border-forme-primary rounded-sm transition-colors group"
                      >
                        <img
                          src={getFullImageUrl(product.primaryImage)}
                          alt={product.name}
                          className="w-12 h-14 object-cover rounded-sm bg-neutral-100 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] uppercase tracking-wider text-forme-text-secondary font-semibold">
                            {product.category}
                          </p>
                          <p className="text-xs font-heading font-semibold text-forme-text-primary truncate group-hover:underline">
                            {product.name}
                          </p>
                          <div className="flex items-center justify-between mt-0.5">
                            <span className="text-xs font-bold text-forme-text-primary">
                              {formatRupiah(product.basePrice)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-forme-text-secondary group-hover:text-forme-primary">
                              {!isAuthenticated ? (
                                <>
                                  <Lock size={10} />
                                  <span>Login</span>
                                </>
                              ) : (
                                <>
                                  <span>Detail</span>
                                  <ArrowRight size={10} />
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Quick Prompts on initial view */}
            {messages.length === 1 && !isSending && (
              <div className="pt-1 space-y-1.5">
                <p className="text-[10px] uppercase tracking-wider font-semibold text-forme-text-secondary">
                  Coba tanyakan:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="text-[11px] px-2.5 py-1.5 bg-neutral-50 hover:bg-forme-primary hover:text-white border border-forme-border rounded-sm text-forme-text-primary transition-colors text-left"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isSending && (
              <div className="flex items-center gap-2 text-xs text-forme-text-secondary bg-neutral-50 border border-forme-border rounded-sm px-3 py-2 w-fit">
                <Loader2 size={14} className="animate-spin text-forme-primary" />
                <span>Mencari rekomendasi FORME...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-forme-border bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya gaya, ukuran, atau stok..."
              maxLength={1000}
              disabled={isSending}
              className="flex-1 text-xs px-3 py-2.5 border border-forme-border rounded-sm focus:outline-none focus:border-forme-primary bg-neutral-50 focus:bg-white transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              aria-label="Kirim pesan"
              className="p-2.5 bg-forme-primary text-white rounded-sm hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="ml-auto flex items-center gap-2.5 px-4 py-3 bg-forme-primary text-white rounded-sm shadow-lg hover:bg-neutral-800 transition-all border border-neutral-800"
      >
        {isOpen ? <MessageSquare size={16} /> : <Sparkles size={16} />}
        <span className="font-heading font-semibold text-xs uppercase tracking-widest">
          {isOpen ? 'Tutup Stylist' : 'AI Stylist'}
        </span>
      </button>
    </div>
  );
};
