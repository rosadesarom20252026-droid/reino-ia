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
    const maxHeight = variant === 'hero' ? 160 : 150;
    const minHeight = variant === 'hero' ? 42 : 28;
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
          : 'pointer-events-none sticky bottom-0 z-10 w-full bg-gradient-to-t from-[#10141B] via-[#10141B]/90 to-transparent pt-3 pb-2.5 px-4 sm:px-6'
      }
    >
      <div className={`mx-auto w-full ${isHero ? 'max-w-[640px]' : 'pointer-events-auto max-w-[780px]'}`}>
        <div
          className={`relative rounded-[22px] border reino-glass-vessel transition-all duration-200 ${
            isHero
              ? 'border-[#08BFC1]/28 px-4 pt-3.5 pb-2.5 focus-within:border-[#08BFC1]/65'
              : 'border-[#08BFC1]/24 px-4 pt-3 pb-2.5 focus-within:border-[#08BFC1]/60'
          }`}
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Pergunte qualquer coisa à Júlia..."
            aria-label="Pergunte qualquer coisa à Júlia"
            className={`w-full resize-none bg-transparent text-white placeholder:text-[#98A4B8] focus:outline-none ${
              isHero
                ? 'max-h-[160px] min-h-[42px] text-[15px] leading-[1.55]'
                : 'max-h-[150px] min-h-[28px] text-[15px] leading-[1.55]'
            }`}
          />

          <div className="mt-2 flex items-center justify-between gap-2">
            {/* Left '+' quick-prompt 3D glass button */}
            <div ref={menuContainerRef} className="relative">
              <button
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-label="Mais opções de início rápido"
                aria-expanded={isMenuOpen}
                title="Sugestões rápidas"
                className="inline-flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl reino-btn-3d text-[#D8E0EC] hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1]"
              >
                <Plus className="h-[19px] w-[19px]" strokeWidth={1.9} />
              </button>

              {isMenuOpen && (
                <div
                  role="menu"
                  className="absolute bottom-13 left-0 z-30 w-60 rounded-xl border border-white/12 reino-glass-panel p-1.5"
                >
                  {QUICK_INSERT_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      role="menuitem"
                      onClick={() => handlePickTemplate(opt.prompt)}
                      className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-[13px] text-white transition-colors hover:bg-[#08BFC1]/14 hover:text-[#33DCE0]"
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
                      className="mt-1 flex w-full items-center border-t border-white/10 px-3 py-2.5 text-left text-[13px] text-[#C7A653] transition-colors hover:bg-[#C7A653]/10"
                    >
                      Nova conversa
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Right Voice Dictation + 3D Turquoise Send / Stop Action */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleVoiceToggle}
                aria-label={isListening ? 'Parar ditado por voz' : 'Falar com a Júlia'}
                title={isListening ? 'Ouvindo...' : 'Falar com a Júlia'}
                className={`inline-flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl reino-btn-3d-gold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1] ${
                  isListening
                    ? 'border-[#C7A653] text-[#E2C679]'
                    : 'text-[#C7A653] hover:text-[#E2C679]'
                }`}
              >
                {isListening ? (
                  <MicOff className="h-[18px] w-[18px]" strokeWidth={1.9} />
                ) : (
                  <Mic className="h-[18px] w-[18px]" strokeWidth={1.9} />
                )}
              </button>

              {isStreaming ? (
                <button
                  type="button"
                  onClick={onStop}
                  title="Interromper resposta"
                  aria-label="Interromper resposta"
                  className="inline-flex h-10 w-10 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl reino-btn-3d border-[#08BFC1]/45 text-[#33DCE0] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1]"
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
                  className={`inline-flex h-10 w-10 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl reino-btn-3d-turquoise text-[#091216] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#33DCE0] ${
                    !canSend ? 'opacity-65 cursor-not-allowed' : ''
                  }`}
                >
                  <ArrowUp className="h-[19px] w-[19px]" strokeWidth={2.4} />
                </button>
              )}
            </div>
          </div>
        </div>

        {voiceNotice && (
          <p className="mt-2 text-center text-[12px] text-[#C7A653]">
            {voiceNotice}
          </p>
        )}
      </div>
    </div>
  );
}
