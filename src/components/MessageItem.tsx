import {useState} from 'react';
import {AlertCircle, Check, Copy, RotateCcw} from 'lucide-react';
import type {Message} from '../types/chat';
import {JuliaAvatar} from './JuliaAvatar';
import {MarkdownRenderer} from './MarkdownRenderer';

interface MessageItemProps {
  message: Message;
  isStreaming: boolean;
  canRegenerate: boolean;
  onRegenerate?: () => void;
}

export function MessageItem({
  message,
  isStreaming,
  canRegenerate,
  onRegenerate,
}: MessageItemProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!message.text) return;
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] sm:max-w-[74%] rounded-2xl rounded-br-md border border-[#D4AF37]/[0.22] bg-[#1A1D24]/95 px-4 sm:px-5 py-3.5 text-[15px] leading-[1.65] text-[#F4F1EA] shadow-[0_8px_24px_rgba(0,0,0,0.28)] whitespace-pre-wrap break-words">
          {message.text}
        </div>
      </div>
    );
  }

  return (
    <article className="group flex items-start gap-3.5 sm:gap-4">
      <div className="pt-0.5 shrink-0">
        <JuliaAvatar size="sm" isStreaming={isStreaming} />
      </div>

      <div className="min-w-0 flex-1 pt-0.5">
        <div className="mb-1.5 flex items-center gap-2">
          <span className="text-[13px] font-semibold text-[#F4F1EA]/90">Júlia</span>
          {isStreaming && (
            <span className="text-[11.5px] text-[#D4AF37]/80">
              {message.text ? 'escrevendo' : 'elaborando resposta'}
            </span>
          )}
        </div>

        {message.error ? (
          <div className="rounded-xl border border-red-400/25 bg-[#191316]/90 px-4 py-3.5 text-[14px] text-[#F4F1EA]/90">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
              <div className="min-w-0 flex-1">
                <p className="leading-relaxed text-red-100/90">{message.error}</p>
                {onRegenerate && (
                  <button
                    type="button"
                    onClick={onRegenerate}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/30 bg-[#1A1D24] px-3 py-1.5 text-[12.5px] font-medium text-[#E8C872] transition-colors hover:border-[#D4AF37]/55 hover:bg-[#222630]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Tentar novamente</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : message.text ? (
          <div className="relative">
            <MarkdownRenderer content={message.text} />
            {isStreaming && (
              <span
                aria-hidden="true"
                className="ml-1 inline-block h-[15px] w-[2px] align-middle bg-[#D4AF37] animate-caret-pulse"
              />
            )}
          </div>
        ) : isStreaming ? (
          <div className="flex items-center gap-1.5 py-2.5" aria-label="Júlia está respondendo">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]/80 animate-caret-pulse" />
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]/80 animate-caret-pulse"
              style={{animationDelay: '180ms'}}
            />
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]/80 animate-caret-pulse"
              style={{animationDelay: '360ms'}}
            />
          </div>
        ) : (
          <div className="rounded-xl border border-[#D4AF37]/20 bg-[#13151A]/85 px-4 py-3 text-[13.5px] text-[#9A968E]">
            <p>A resposta anterior não foi concluída.</p>
            {onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/30 bg-[#1A1D24] px-3 py-1.5 text-[12.5px] font-medium text-[#E8C872] transition-colors hover:border-[#D4AF37]/55 hover:bg-[#222630]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Tentar novamente</span>
              </button>
            )}
          </div>
        )}

        {/* Subtle hover actions for completed responses */}
        {!isStreaming && !message.error && message.text && (
          <div className="mt-2.5 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-150">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#9A968E] transition-colors duration-150 hover:bg-[#1A1D24] hover:text-[#F4F1EA] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/60"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#E8C872]" />
                  <span className="text-[#E8C872]">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar</span>
                </>
              )}
            </button>

            {canRegenerate && onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#9A968E] transition-colors duration-150 hover:bg-[#1A1D24] hover:text-[#E8C872] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/60"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Regerar</span>
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
