import type {MessageRole} from '../types/chat';

export interface ChatHistoryMessage {
  role: MessageRole;
  text: string;
}

export interface SendChatOptions {
  messages: ChatHistoryMessage[];
  signal?: AbortSignal;
}

const RESTART_RETRY_DELAY_MS = 1000;

function waitWithSignal(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'));
  }
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, {once: true});
  });
}

function isHtmlPayload(contentType: string, rawText: string): boolean {
  if (contentType.toLowerCase().includes('text/html')) {
    return true;
  }
  const trimmed = rawText.trimStart().toLowerCase();
  return trimmed.startsWith('<!doctype') || trimmed.startsWith('<html');
}

export async function sendChatMessage({
  messages,
  signal,
}: SendChatOptions): Promise<string> {
  // Server already handles bounded Gemini retries/fallback.
  // Client only retries once if the server/proxy briefly returns HTML or 502 while restarting.
  const maxAttempts = 2;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    if (attempt > 0) {
      await waitWithSignal(RESTART_RETRY_DELAY_MS, signal);
    }

    let response: Response;
    try {
      response = await fetch('/api/chat', {
        method: 'POST',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({messages}),
        signal,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      if (attempt < maxAttempts - 1) {
        continue;
      }
      throw new Error(
        'Não foi possível conectar ao servidor da Reino IA. Verifique sua conexão e tente novamente.',
      );
    }

    const contentType = response.headers.get('content-type') ?? '';
    const rawText = await response.text();
    const htmlResponse = isHtmlPayload(contentType, rawText);

    let data: {text?: string; error?: string} | null = null;
    if (rawText.trim() && !htmlResponse) {
      try {
        data = JSON.parse(rawText) as {text?: string; error?: string};
      } catch {
        data = null;
      }
    }

    // Do not multiply upstream calls when the backend already returned a structured JSON error (429/503/etc.)
    const isProxyRestartInterruption =
      htmlResponse || (!data?.error && response.status === 502);

    if (attempt < maxAttempts - 1 && isProxyRestartInterruption) {
      continue;
    }

    if (!response.ok) {
      const exactError =
        data?.error ||
        (htmlResponse
          ? 'O servidor da Reino IA está reiniciando no momento. Tente novamente em alguns segundos.'
          : rawText.trim() || '') ||
        `Erro HTTP ${response.status} (${response.statusText || 'Falha na requisição'})`;
      throw new Error(exactError);
    }

    if (data?.error) {
      throw new Error(data.error);
    }

    if (!data || typeof data.text !== 'string' || !data.text.trim()) {
      const detail = htmlResponse
        ? 'O servidor retornou HTML em vez de JSON (pode estar reiniciando). Tente novamente em alguns segundos.'
        : 'O servidor retornou uma resposta sem texto. Tente novamente.';
      throw new Error(detail);
    }

    return data.text;
  }

  throw new Error('Não foi possível obter resposta do servidor. Tente novamente.');
}
