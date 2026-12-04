import {useState} from 'react';
import {Check, Copy, Download, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const {isInstallable, isInstalled, isIOS, isInIframe, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Hide completely once opened as an installed standalone app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
      return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#13151A]/90 px-3 text-[12.5px] font-medium text-[#E8C872] transition-all duration-150 hover:border-[#E8C872]/60 hover:bg-[#1A1D24] hover:shadow-[0_0_18px_rgba(212,175,55,0.14)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5 text-[#D4AF37]" strokeWidth={2} />
        <span>Instalar App</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#D4AF37]/25 bg-[#13151A] p-6 text-[#F4F1EA] shadow-[0_24px_64px_rgba(0,0,0,0.75)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Ícone Reino IA"
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 rounded-xl border border-[#D4AF37]/30 object-cover"
                />
                <div>
                  <h2
                    id="install-guide-title"
                    className="text-[16px] font-semibold text-[#F4F1EA]"
                  >
                    Instalar Reino IA
                  </h2>
                  <p className="text-[12.5px] text-[#9A968E]">
                    Acesse direto pelo ícone na sua tela inicial
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fechar instruções"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9A968E] hover:bg-[#1A1D24] hover:text-[#F4F1EA] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-[13.5px] leading-relaxed text-[#F4F1EA]/90">
              {isInIframe ? (
                <>
                  <p className="text-[#9A968E]">
                    Para criar o ícone do aplicativo no celular ou no computador, abra o
                    Reino IA fora desta prévia em uma aba direta do navegador:
                  </p>
                  <ol className="space-y-2.5 pl-4 list-decimal marker:text-[#D4AF37]">
                    <li>
                      Copie o link abaixo (ou use o botão de abrir em nova aba /
                      compartilhar no topo da plataforma) e abra no Chrome, Edge ou Safari.
                    </li>
                    <li>
                      Toque em <strong className="text-[#E8C872]">Instalar App</strong> (ou
                      em <strong className="text-[#E8C872]">Adicionar à Tela de Início</strong>{' '}
                      no menu do navegador).
                    </li>
                  </ol>
                </>
              ) : isIOS ? (
                <ol className="space-y-2.5 pl-4 list-decimal marker:text-[#D4AF37]">
                  <li className="flex items-start gap-2">
                    <span>
                      Toque no botão{' '}
                      <strong className="inline-flex items-center gap-1 text-[#E8C872]">
                        Compartilhar <Share className="inline h-3.5 w-3.5" />
                      </strong>{' '}
                      na barra do Safari.
                    </span>
                  </li>
                  <li>
                    Role as opções e toque em{' '}
                    <strong className="text-[#E8C872]">Adicionar à Tela de Início</strong>.
                  </li>
                  <li>
                    Confirme em <strong className="text-[#E8C872]">Adicionar</strong> — o
                    ícone dourado da Reino IA aparecerá junto aos seus apps.
                  </li>
                </ol>
              ) : (
                <ol className="space-y-2.5 pl-4 list-decimal marker:text-[#D4AF37]">
                  <li className="flex items-start gap-2">
                    <span>
                      No <strong className="text-[#E8C872]">Chrome ou Edge</strong>, clique
                      no ícone de instalação na barra de endereço ou abra o menu do
                      navegador{' '}
                      <Smartphone className="inline h-3.5 w-3.5 text-[#D4AF37]" />.
                    </span>
                  </li>
                  <li>
                    Escolha <strong className="text-[#E8C872]">Instalar Reino IA</strong> ou{' '}
                    <strong className="text-[#E8C872]">Adicionar à tela inicial</strong>.
                  </li>
                </ol>
              )}
            </div>

            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopyUrl()}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#1A1D24] px-4 py-2.5 text-[13px] font-medium text-[#E8C872] transition-colors hover:border-[#D4AF37]/55 hover:bg-[#222630]"
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Link copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copiar link do app</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-xl px-4 py-2.5 text-[13px] font-medium text-[#9A968E] hover:bg-[#1A1D24] hover:text-[#F4F1EA] transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
