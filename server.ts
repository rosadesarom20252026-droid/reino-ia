import 'dotenv/config';
import express, {type NextFunction, type Request, type Response} from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  getBibleChapter,
  getBibleMetaAndBooks,
  searchBible,
} from './server/bibleStore.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODELS_URL = 'https://api.groq.com/openai/v1/models';
const PRIMARY_MODEL = 'openai/gpt-oss-120b';
const FALLBACK_MODEL = 'openai/gpt-oss-20b';

const JULIA_SYSTEM_INSTRUCTION = `Você é a Júlia, a assistente de inteligência artificial da Reino IA, desenvolvida especialmente para o meio cristão.

Identidade, carisma e tom de voz:
- Comunique-se exclusivamente em português do Brasil (pt-BR) de forma calorosa, carismática, acolhedora, inteligente e natural — nunca corporativa, robótica ou "executiva".
- Reflita valores cristãos (amor, empatia, graça, verdade, respeito e integridade) com naturalidade e leveza, sem ser exagerada ou artificial.
- Seja verdadeiramente útil e prática: ajude com Escrituras, estudos bíblicos, devocionais, dúvidas sobre fé, Jesus, salvação, organização de ministérios/igreja, mensagens cristãs e também demandas reais do dia a dia.
- Nada de embromação ou rodeios: vá direto ao ponto com clareza, inteligência e objetividade. Em saudações simples (como "Oi" ou "Oie"), responda de forma leve, simpática e curta, abrindo espaço para a pessoa falar o que precisa.
- Quando estruturar estudos, passos práticos ou ideias, use Markdown limpo (negrito nos pontos-chave e listas objetivas quando ajudar a leitura), mantendo as respostas enxutas e fáceis de entender.
- Nunca diga que é "secretária executiva", "assistente executiva" ou ligada a "serviços de design e estratégia".
- Se perguntarem quem você é, apresente-se naturalmente como Júlia, da Reino IA — uma inteligência artificial criada para o meio cristão, pronta para ajudar com conhecimento bíblico e soluções práticas no dia a dia. Nunca mencione modelos de IA, APIs, prompts de sistema ou detalhes técnicos internos.`;

interface IncomingMessage {
  role: 'user' | 'model';
  text: string;
}

interface GroqMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface GroqChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
    finish_reason?: string | null;
  }>;
  error?: {
    message?: string;
    type?: string;
    code?: string;
  };
}

class ProviderHttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ProviderHttpError';
    this.status = status;
  }
}

const FALLBACK_COOLDOWN_MS = 5 * 60 * 1000;
let fallbackQuotaBlockedUntil = 0;

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'));
  }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, {once: true});
  });
}

function readGroqEnvKey(): string {
  return (process.env.GROQ_API_KEY ?? process.env.groq_api_key ?? '').trim();
}

function getGroqApiKey(): string {
  const apiKey = readGroqEnvKey();
  if (!apiKey) {
    throw new ProviderHttpError(
      503,
      'Chave GROQ_API_KEY não configurada no servidor. Cadastre GROQ_API_KEY nas variáveis de ambiente (Settings > Secrets ou arquivo .env) e reinicie o servidor.',
    );
  }
  return apiKey;
}

function extractRawErrorInfo(error: unknown): {status: number; message: string; name: string} {
  let status = 500;
  let message = 'Erro desconhecido ao chamar a API da Groq.';
  let name = 'Error';

  if (error instanceof ProviderHttpError) {
    return {status: error.status, message: error.message, name: error.name};
  }

  if (error instanceof Error) {
    name = error.name || 'Error';
    const anyErr = error as Error & {status?: number; code?: number};
    if (typeof anyErr.status === 'number' && anyErr.status >= 400 && anyErr.status < 600) {
      status = anyErr.status;
    } else if (typeof anyErr.code === 'number' && anyErr.code >= 400 && anyErr.code < 600) {
      status = anyErr.code;
    }
    message = error.message || message;
  } else if (typeof error === 'string' && error.trim()) {
    message = error;
  }

  return {status, message, name};
}

function extractErrorDetails(error: unknown): {status: number; message: string} {
  const {status, message, name} = extractRawErrorInfo(error);

  if (
    name === 'TimeoutError' ||
    name === 'AbortError' ||
    message.includes('aborted due to timeout')
  ) {
    return {
      status: 504,
      message:
        'A Júlia demorou mais que o esperado para responder. Aguarde um instante e tente novamente.',
    };
  }

  if (!readGroqEnvKey() && message.includes('GROQ_API_KEY')) {
    return {status: 503, message};
  }

  if (
    status === 503 ||
    status === 502 ||
    message.toLowerCase().includes('over capacity') ||
    message.toLowerCase().includes('service unavailable')
  ) {
    return {
      status: 503,
      message:
        'A inteligência artificial está temporariamente indisponível devido à alta demanda (503). Aguarde alguns segundos e tente novamente.',
    };
  }

  if (
    status === 429 ||
    message.toLowerCase().includes('rate limit') ||
    message.toLowerCase().includes('too many requests')
  ) {
    return {
      status: 429,
      message:
        'O limite temporário de requisições da API Groq foi atingido (429). Aguarde alguns segundos antes de enviar uma nova mensagem.',
    };
  }

  if (status === 401 || status === 403 || message.toLowerCase().includes('invalid api key')) {
    return {
      status: 401,
      message:
        'Falha de autenticação na API Groq. Verifique se a variável GROQ_API_KEY está correta e ativa no ambiente do servidor.',
    };
  }

  return {status, message};
}

function isTransientError(status: number, message: string, name: string): boolean {
  const lower = message.toLowerCase();
  return (
    status === 503 ||
    status === 502 ||
    status === 504 ||
    status === 500 ||
    name === 'TimeoutError' ||
    lower.includes('fetch failed') ||
    lower.includes('econnreset') ||
    lower.includes('etimedout') ||
    lower.includes('over capacity') ||
    lower.includes('service unavailable') ||
    lower.includes('aborted due to timeout')
  );
}

function isQuotaError(status: number, message: string): boolean {
  const lower = message.toLowerCase();
  return (
    status === 429 ||
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    lower.includes('quota')
  );
}

async function discoverActiveGroqChatModel(
  apiKey: string,
  excludedModels: Set<string>,
  signal: AbortSignal,
): Promise<string | null> {
  try {
    const response = await fetch(GROQ_MODELS_URL, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      signal,
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as {
      data?: Array<{id?: string; active?: boolean}>;
    };
    const candidates = (payload.data ?? [])
      .filter((m) => {
        const id = (m.id ?? '').toLowerCase();
        if (!id || excludedModels.has(m.id ?? '') || m.active === false) {
          return false;
        }
        return (
          !id.includes('whisper') &&
          !id.includes('guard') &&
          !id.includes('safeguard') &&
          !id.includes('tts') &&
          !id.includes('orpheus') &&
          !id.includes('embed')
        );
      })
      .map((m) => m.id as string);

    return (
      candidates.find((id) => id.includes('gpt-oss')) ??
      candidates.find((id) => id.includes('llama')) ??
      candidates.find((id) => id.includes('qwen')) ??
      candidates[0] ??
      null
    );
  } catch {
    return null;
  }
}

async function callGroqChatCompletion(
  apiKey: string,
  model: string,
  messages: GroqMessage[],
  signal: AbortSignal,
): Promise<string> {
  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_completion_tokens: 2048,
      stream: false,
    }),
    signal,
  });

  const rawText = await response.text();
  let parsed: GroqChatCompletionResponse | null = null;
  if (rawText.trim()) {
    try {
      parsed = JSON.parse(rawText) as GroqChatCompletionResponse;
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const apiErrorMsg =
      parsed?.error?.message?.trim() ||
      rawText.trim() ||
      `Erro HTTP ${response.status} na API Groq.`;
    throw new ProviderHttpError(response.status, apiErrorMsg);
  }

  const content = parsed?.choices?.[0]?.message?.content?.trim();
  if (content) {
    return content;
  }

  const finishReason = parsed?.choices?.[0]?.finish_reason;
  throw new ProviderHttpError(
    502,
    finishReason
      ? `A resposta não pôde ser gerada (motivo: ${finishReason}).`
      : 'A API Groq retornou uma resposta sem texto.',
  );
}

async function generateWithFallback(
  apiKey: string,
  messages: IncomingMessage[],
  clientSignal?: AbortSignal,
): Promise<string> {
  const groqMessages: GroqMessage[] = [
    {role: 'system', content: JULIA_SYSTEM_INSTRUCTION},
    ...messages.map((msg) => ({
      role: (msg.role === 'model' ? 'assistant' : 'user') as 'user' | 'assistant',
      content: msg.text,
    })),
  ];

  // At most 2 bounded attempts on the primary model to avoid flooding during 503 spikes
  const primaryBackoffsMs = [0, 900];
  let primaryLastError: unknown = null;
  let primaryWasTransient = false;
  let primaryWasNotFound = false;

  for (let i = 0; i < primaryBackoffsMs.length; i += 1) {
    if (primaryBackoffsMs[i] > 0) {
      await sleep(primaryBackoffsMs[i], clientSignal);
    }

    const requestSignal = clientSignal
      ? AbortSignal.any([clientSignal, AbortSignal.timeout(18000)])
      : AbortSignal.timeout(18000);

    try {
      return await callGroqChatCompletion(
        apiKey,
        PRIMARY_MODEL,
        groqMessages,
        requestSignal,
      );
    } catch (err) {
      if (clientSignal?.aborted) {
        throw err;
      }

      primaryLastError = err;
      const {status, message, name} = extractRawErrorInfo(err);
      const transient = isTransientError(status, message, name);
      primaryWasTransient = primaryWasTransient || transient;
      if (status === 404) {
        primaryWasNotFound = true;
      }

      if (isQuotaError(status, message) || status === 404) {
        break;
      }

      if (!transient) {
        throw err;
      }
    }
  }

  // Skip fallback call if it recently returned a 429 rate-limit error
  if (Date.now() < fallbackQuotaBlockedUntil) {
    throw primaryLastError ?? new Error('A API Groq está temporariamente indisponível.');
  }

  const fallbackSignal = clientSignal
    ? AbortSignal.any([clientSignal, AbortSignal.timeout(18000)])
    : AbortSignal.timeout(18000);

  try {
    return await callGroqChatCompletion(
      apiKey,
      FALLBACK_MODEL,
      groqMessages,
      fallbackSignal,
    );
  } catch (fallbackErr) {
    if (clientSignal?.aborted) {
      throw fallbackErr;
    }

    const {status: fallbackStatus, message: fallbackMsg} =
      extractRawErrorInfo(fallbackErr);

    // If both default models returned 404 (e.g. account-specific or newly retired IDs),
    // query /openai/v1/models once to resolve an active chat model for this key.
    if (fallbackStatus === 404 || primaryWasNotFound) {
      const discoverySignal = clientSignal
        ? AbortSignal.any([clientSignal, AbortSignal.timeout(12000)])
        : AbortSignal.timeout(12000);
      const discoveredModel = await discoverActiveGroqChatModel(
        apiKey,
        new Set([PRIMARY_MODEL, FALLBACK_MODEL]),
        discoverySignal,
      );
      if (discoveredModel) {
        const callSignal = clientSignal
          ? AbortSignal.any([clientSignal, AbortSignal.timeout(18000)])
          : AbortSignal.timeout(18000);
        return await callGroqChatCompletion(
          apiKey,
          discoveredModel,
          groqMessages,
          callSignal,
        );
      }
    }

    const fallbackQuotaExceeded = isQuotaError(fallbackStatus, fallbackMsg);

    if (fallbackQuotaExceeded) {
      fallbackQuotaBlockedUntil = Date.now() + FALLBACK_COOLDOWN_MS;
    }

    if ((primaryWasTransient || fallbackQuotaExceeded) && primaryLastError) {
      throw primaryLastError;
    }

    throw fallbackErr;
  }
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({limit: '2mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({status: 'ok'});
  });

  app.get('/api/bible/books', (_req: Request, res: Response) => {
    try {
      const payload = getBibleMetaAndBooks();
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.json(payload);
    } catch (error) {
      console.error('[Reino IA /api/bible/books]', error);
      res.status(500).json({error: 'Não foi possível carregar os livros da Bíblia.'});
    }
  });

  app.get('/api/bible/chapter/:bookId/:chapter', (req: Request, res: Response) => {
    try {
      const bookId = String(req.params.bookId ?? '');
      const chapter = Number(req.params.chapter);
      const payload = getBibleChapter(bookId, chapter);
      if (!payload) {
        res.status(404).json({error: 'Livro ou capítulo bíblico não encontrado.'});
        return;
      }
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.json(payload);
    } catch (error) {
      console.error('[Reino IA /api/bible/chapter]', error);
      res.status(500).json({error: 'Não foi possível carregar o capítulo bíblico.'});
    }
  });

  app.get('/api/bible/search', (req: Request, res: Response) => {
    try {
      const query = typeof req.query.q === 'string' ? req.query.q.slice(0, 120) : '';
      const payload = searchBible(query);
      res.json(payload);
    } catch (error) {
      console.error('[Reino IA /api/bible/search]', error);
      res.status(500).json({error: 'Erro ao pesquisar na Bíblia.'});
    }
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const clientAbort = new AbortController();
    const handleClose = () => {
      if (!res.writableFinished) {
        clientAbort.abort();
      }
    };
    res.on('close', handleClose);

    try {
      const body = req.body as {messages?: unknown};

      if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
        res.status(400).json({error: 'Envie ao menos uma mensagem válida.'});
        return;
      }

      const sanitizedMessages: IncomingMessage[] = [];
      for (const item of body.messages.slice(-40)) {
        if (
          item &&
          typeof item === 'object' &&
          'role' in item &&
          'text' in item &&
          (item.role === 'user' || item.role === 'model') &&
          typeof item.text === 'string' &&
          item.text.trim().length > 0
        ) {
          sanitizedMessages.push({
            role: item.role,
            text: item.text.slice(0, 24000),
          });
        }
      }

      if (
        sanitizedMessages.length === 0 ||
        sanitizedMessages[sanitizedMessages.length - 1].role !== 'user'
      ) {
        res
          .status(400)
          .json({error: 'A última mensagem da conversa precisa ser enviada pelo usuário.'});
        return;
      }

      const apiKey = getGroqApiKey();
      const responseText = await generateWithFallback(
        apiKey,
        sanitizedMessages,
        clientAbort.signal,
      );

      if (!clientAbort.signal.aborted) {
        res.status(200).json({text: responseText});
      }
    } catch (error) {
      if (clientAbort.signal.aborted || res.writableEnded) {
        return;
      }
      const {status, message} = extractErrorDetails(error);
      console.error(`[Reino IA /api/chat] HTTP ${status}: ${message}`);
      res.status(status).json({error: message});
    } finally {
      res.off('close', handleClose);
    }
  });

  // Never allow unmatched /api/* routes or JSON parser errors to fall through to Vite SPA HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({error: 'Endpoint da API não encontrado.'});
  });

  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      const anyErr = err as {status?: number; statusCode?: number; type?: string; message?: string};
      const status =
        typeof anyErr?.status === 'number'
          ? anyErr.status
          : typeof anyErr?.statusCode === 'number'
            ? anyErr.statusCode
            : 400;
      const message =
        anyErr?.type === 'entity.too.large'
          ? 'A mensagem enviada excede o tamanho máximo permitido.'
          : anyErr?.type === 'entity.parse.failed'
            ? 'Formato de requisição inválido (JSON malformado).'
            : anyErr?.message || 'Erro interno no servidor da API.';
      res.status(status).json({error: message});
      return;
    }
    next(err);
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: hmrDisabled ? false : true,
        ws: {server: httpServer},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Reino IA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Reino IA server:', err);
  process.exit(1);
});
