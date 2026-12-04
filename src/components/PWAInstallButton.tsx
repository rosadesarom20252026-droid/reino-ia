import {useState} from 'react';
import {Check, Copy, Download, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const {isInstallable, isInstalled, isIOS, isInIframe, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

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
        className="inline-flex h-9 items-center gap-2 rounded-xl reino-btn-3d px-3 text-[12.5px] font-medium text-[#33DCE0] hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1] whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5 text-[#08BFC1]" strokeWidth={2} />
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
            className="w-full max-w-md rounded-2xl border border-[#08BFC1]/30 reino-glass-panel p-6 text-white shadow-[0_24px_64px_rgba(4,7,14,0.8)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Ícone Reino IA"
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 rounded-xl border border-[#08BFC1]/35 object-cover"
                />
                <div>
                  <h2
                    id="install-guide-title"
                    className="text-[16px] font-semibold text-white"
                  >
                    Instalar Reino IA
                  </h2>
                  <p className="text-[12.5px] text-[#9AA5B8]">
                    Acesse direto pelo ícone na sua tela inicial
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fechar instruções"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9AA5B8] hover:bg-[#1E2636] hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-[13.5px] leading-relaxed text-[#E2E8F0]">
              {isInIframe ? (
                <>
                  <p className="text-[#9AA5B8]">
                    Para criar o ícone do aplicativo no celular ou no computador, abra o
                    Reino IA fora desta prévia em uma aba direta do navegador:
                  </p>
                  <ol className="space-y-2.5 pl-4 list-decimal marker:text-[#08BFC1]">
                    <li>
                      Copie o link abaixo (ou use o botão de abrir em nova aba /
                      compartilhar no topo da plataforma) e abra no Chrome, Edge ou Safari.
                    </li>
                    <li>
                      Toque em <strong className="text-[#34E2E4]">Instalar App</strong> (ou
                      em <strong className="text-[#34E2E4]">Adicionar à Tela de Início</strong>{' '}
                      no menu do navegador).
                    </li>
                  </ol>
                </>
              ) : isIOS ? (
                <ol className="space-y-2.5 pl-4 list-decimal marker:text-[#08BFC1]">
                  <li className="flex items-start gap-2">
                    <span>
                      Toque no botão{' '}
                      <strong className="inline-flex items-center gap-1 text-[#34E2E4]">
                        Compartilhar <Share className="inline h-3.5 w-3.5" />
                      </strong>{' '}
                      na barra do Safari.
                    </span>
                  </li>
                  <li>
                    Role as opções e toque em{' '}
                    <strong className="text-[#34E2E4]">Adicionar à Tela de Início</strong>.
                  </li>
                  <li>
                    Confirme em <strong className="text-[#34E2E4]">Adicionar</strong> — o
                    ícone da Reino IA aparecerá junto aos seus apps.
                  </li>
                </ol>
              ) : (
                <ol className="space-y-2.5 pl-4 list-decimal marker:text-[#08BFC1]">
                  <li className="flex items-start gap-2">
                    <span>
                      No <strong className="text-[#34E2E4]">Chrome ou Edge</strong>, clique
                      no ícone de instalação na barra de endereço ou abra o menu do
                      navegador{' '}
                      <Smartphone className="inline h-3.5 w-3.5 text-[#08BFC1]" />.
                    </span>
                  </li>
                  <li>
                    Escolha <strong className="text-[#34E2E4]">Instalar Reino IA</strong> ou{' '}
                    <strong className="text-[#34E2E4]">Adicionar à tela inicial</strong>.
                  </li>
                </ol>
              )}
            </div>

            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopyUrl()}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#08BFC1]/35 bg-[#15202C] px-4 py-2.5 text-[13px] font-medium text-[#34E2E4] transition-colors hover:border-[#08BFC1]/65 hover:bg-[#1A2938]"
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
                className="rounded-xl px-4 py-2.5 text-[13px] font-medium text-[#9AA5B8] hover:bg-[#1E2636] hover:text-white transition-colors"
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
