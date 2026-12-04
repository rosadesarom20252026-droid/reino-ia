import {useState} from 'react';
import {AlertCircle, Check, Copy, RotateCcw} from 'lucide-react';
import type {Message} from '../types/chat';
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
        <div className="max-w-[85%] sm:max-w-[74%] rounded-2xl rounded-br-md border border-white/[0.12] reino-glass-vessel px-4 sm:px-5 py-3.5 text-[15px] leading-[1.65] text-white whitespace-pre-wrap break-words">
          {message.text}
        </div>
      </div>
    );
  }

  return (
    <article className="group">
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-[13.5px] font-semibold tracking-[0.01em] text-[#08BFC1]">
            Júlia
          </span>
          <span className="text-[11.5px] text-[#9AA5B8]">
            <span aria-hidden="true" className="mr-1.5">·</span>
            Assistente
          </span>
          {isStreaming && (
            <span className="text-[11.5px] font-medium text-[#C7A653]">
              <span aria-hidden="true" className="mr-1.5">·</span>
              {message.text ? 'escrevendo' : 'elaborando resposta'}
            </span>
          )}
        </div>

        {message.error ? (
          <div className="rounded-xl border border-red-400/30 bg-[#22161B]/90 px-4 py-3.5 text-[14px] text-white/95">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
              <div className="min-w-0 flex-1">
                <p className="leading-relaxed text-red-100/95">{message.error}</p>
                {onRegenerate && (
                  <button
                    type="button"
                    onClick={onRegenerate}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg reino-btn-3d px-3 py-1.5 text-[12.5px] font-medium text-[#33DCE0]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Tentar novamente</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : message.text ? (
          <div className="relative rounded-2xl border border-white/[0.08] reino-glass-row px-4 sm:px-5 py-4">
            <MarkdownRenderer content={message.text} />
            {isStreaming && (
              <span
                aria-hidden="true"
                className="ml-1 inline-block h-[15px] w-[2px] align-middle bg-[#08BFC1] animate-caret-pulse"
              />
            )}
          </div>
        ) : isStreaming ? (
          <div
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] reino-glass-row px-4 py-3"
            aria-label="Júlia está respondendo"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#08BFC1] animate-caret-pulse" />
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#C7A653] animate-caret-pulse"
              style={{animationDelay: '180ms'}}
            />
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#08BFC1] animate-caret-pulse"
              style={{animationDelay: '360ms'}}
            />
          </div>
        ) : (
          <div className="rounded-xl border border-white/[0.09] reino-glass-row px-4 py-3 text-[13.5px] text-[#B7C1D1]">
            <p>A resposta anterior não foi concluída.</p>
            {onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg reino-btn-3d px-3 py-1.5 text-[12.5px] font-medium text-[#33DCE0]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Tentar novamente</span>
              </button>
            )}
          </div>
        )}

        {/* Subtle hover actions for completed responses */}
        {!isStreaming && !message.error && message.text && (
          <div className="mt-2 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-150">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#9AA5B8] transition-colors duration-150 hover:bg-[#1B2230] hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#08BFC1]" />
                  <span className="text-[#08BFC1]">Copiado</span>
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
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#9AA5B8] transition-colors duration-150 hover:bg-[#1B2230] hover:text-[#C7A653] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1]"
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
