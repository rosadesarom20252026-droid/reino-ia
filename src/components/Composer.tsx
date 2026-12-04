import {useEffect, useRef, useState, type KeyboardEvent, type RefObject} from 'react';
import {ArrowUp, Mic, MicOff, Plus, Square} from 'lucide-react';

interface ComposerProps {
  value: string;
  isStreaming: boolean;
  variant?: 'hero' | 'docked';
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  onChange: (next: string) => void;
  onSend: (overrideText?: string) => void;
  onStop: () => void;
  onNewChat?: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructorLike = new () => SpeechRecognitionInstanceLike;

const QUICK_INSERT_OPTIONS = [
  {
    label: 'Estudar um versículo',
    prompt: 'Júlia, quero estudar um versículo bíblico com contexto e aplicação prática: ',
  },
  {
    label: 'Criar devocional do dia',
    prompt: 'Júlia, prepare um devocional curto e edificante para hoje sobre ',
  },
  {
    label: 'Organizar ministério / culto',
    prompt: 'Júlia, me ajude a organizar ',
  },
];

export function Composer({
  value,
  isStreaming,
  variant = 'docked',
  inputRef,
  onChange,
  onSend,
  onStop,
  onNewChat,
}: ComposerProps) {
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const textareaRef = inputRef ?? internalRef;
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const maxHeight = variant === 'hero' ? 180 : 160;
    const minHeight = variant === 'hero' ? 54 : 30;
    const nextHeight = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${Math.max(nextHeight, minHeight)}px`;
  }, [value, variant, textareaRef]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isMenuOpen]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (!isStreaming && value.trim()) {
        onSend();
      }
    }
  };

  const handleVoiceToggle = () => {
    setVoiceNotice(null);

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructorLike;
      webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
    };
    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!Recognition) {
      setVoiceNotice('Ditado por voz não disponível neste navegador.');
      window.setTimeout(() => setVoiceNotice(null), 3200);
      return;
    }

    try {
      const recognition = new Recognition();
      recognition.lang = 'pt-BR';
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        const parts: string[] = [];
        for (let i = 0; i < event.results.length; i += 1) {
          const transcript = event.results[i]?.[0]?.transcript?.trim();
          if (transcript) parts.push(transcript);
        }
        const spokenText = parts.join(' ').trim();
        if (spokenText) {
          const next = value.trim() ? `${value.trim()} ${spokenText}` : spokenText;
          onChange(next);
          textareaRef.current?.focus();
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        setVoiceNotice('Não foi possível acessar o microfone.');
        window.setTimeout(() => setVoiceNotice(null), 3200);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNotice('Microfone indisponível.');
      window.setTimeout(() => setVoiceNotice(null), 3200);
    }
  };

  const handlePickTemplate = (promptPrefix: string) => {
    setIsMenuOpen(false);
    onChange(promptPrefix);
    window.setTimeout(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        const len = promptPrefix.length;
        el.setSelectionRange(len, len);
      }
    }, 0);
  };

  const canSend = value.trim().length > 0 && !isStreaming;
  const isHero = variant === 'hero';

  return (
    <div
      className={
        isHero
          ? 'w-full'
          : 'pointer-events-none sticky bottom-0 z-10 w-full bg-gradient-to-t from-[#0A0B0E] via-[#0A0B0E]/92 to-transparent pt-4 pb-3 px-4 sm:px-6'
      }
    >
      <div className={`mx-auto w-full ${isHero ? 'max-w-[640px]' : 'pointer-events-auto max-w-[780px]'}`}>
        <div
          className={`relative rounded-2xl border backdrop-blur-xl transition-all duration-200 ${
            isHero
              ? 'border-[#D4AF37]/25 bg-[#121210]/95 px-4 pt-3.5 pb-3 shadow-[0_20px_56px_rgba(0,0,0,0.55)] focus-within:border-[#D4AF37]/55'
              : 'border-[#D4AF37]/22 bg-[#121210]/92 px-4 pt-3 pb-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.5)] focus-within:border-[#D4AF37]/50'
          }`}
        >
          <textarea
            ref={textareaRef}
            rows={isHero ? 2 : 1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Pergunte qualquer coisa à Júlia..."
            aria-label="Pergunte qualquer coisa à Júlia"
            className={`w-full resize-none bg-transparent text-[#F4F1EA] placeholder:text-[#9A968E]/80 focus:outline-none ${
              isHero
                ? 'max-h-[180px] min-h-[54px] text-[15.5px] leading-[1.55]'
                : 'max-h-[160px] min-h-[30px] text-[15px] leading-[1.55]'
            }`}
          />

          <div className="mt-2 flex items-center justify-between gap-2">
            {/* Left '+' quick-prompt menu */}
            <div ref={menuContainerRef} className="relative">
              <button
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-label="Mais opções de início rápido"
                aria-expanded={isMenuOpen}
                title="Sugestões rápidas"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#B9B3A4] transition-colors duration-150 hover:bg-[#1E1C16] hover:text-[#E8C872] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/70"
              >
                <Plus className="h-5 w-5" strokeWidth={1.85} />
              </button>

              {isMenuOpen && (
                <div
                  role="menu"
                  className="absolute bottom-12 left-0 z-30 w-60 rounded-xl border border-[#D4AF37]/25 bg-[#151411] p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.75)]"
                >
                  {QUICK_INSERT_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      role="menuitem"
                      onClick={() => handlePickTemplate(opt.prompt)}
                      className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-[13px] text-[#F4F1EA] transition-colors hover:bg-[#1E1C15] hover:text-[#E8C872]"
                    >
                      {opt.label}
                    </button>
                  ))}
                  {onNewChat && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onNewChat();
                      }}
                      className="mt-1 flex w-full items-center border-t border-[#D4AF37]/12 px-3 py-2.5 text-left text-[13px] text-[#D4AF37] transition-colors hover:bg-[#1E1C15]"
                    >
                      Nova conversa
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Right Voice Dictation + Gold Send/Stop Action */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleVoiceToggle}
                aria-label={isListening ? 'Parar ditado por voz' : 'Falar com a Júlia'}
                title={isListening ? 'Ouvindo...' : 'Falar com a Júlia'}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/70 ${
                  isListening
                    ? 'bg-[#D4AF37]/20 text-[#E8C872] animate-pulse'
                    : 'text-[#D4AF37] hover:bg-[#1E1C16] hover:text-[#E8C872]'
                }`}
              >
                {isListening ? (
                  <MicOff className="h-[19px] w-[19px]" strokeWidth={1.85} />
                ) : (
                  <Mic className="h-[19px] w-[19px]" strokeWidth={1.85} />
                )}
              </button>

              {isStreaming ? (
                <button
                  type="button"
                  onClick={onStop}
                  title="Interromper resposta"
                  aria-label="Interromper resposta"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/45 bg-[#1B1811] text-[#E8C872] transition-all duration-150 hover:border-[#E8C872]/75 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSend()}
                  disabled={!canSend}
                  title="Enviar mensagem"
                  aria-label="Enviar mensagem"
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E8C872] ${
                    canSend
                      ? 'reino-gold-gradient text-[#0A0B0E] shadow-[0_4px_16px_rgba(212,175,55,0.28)] hover:brightness-110 active:scale-[0.97]'
                      : 'bg-[#D4AF37]/85 text-[#0A0B0E]/80 hover:bg-[#D4AF37] disabled:opacity-55 disabled:cursor-not-allowed'
                  }`}
                >
                  <ArrowUp className="h-[19px] w-[19px]" strokeWidth={2.25} />
                </button>
              )}
            </div>
          </div>
        </div>

        {voiceNotice && (
          <p className="mt-2 text-center text-[12px] text-[#E8C872]/90">
            {voiceNotice}
          </p>
        )}
      </div>
    </div>
  );
}
