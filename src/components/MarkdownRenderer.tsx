import {isValidElement, useState, type ReactNode} from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {Check, Copy} from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join('');
  }
  if (isValidElement<{children?: ReactNode}>(node)) {
    return extractText(node.props.children);
  }
  return '';
}

function CodeBlock({
  language,
  code,
}: {
  language: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard is unavailable
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-[#08BFC1]/22 bg-[#0D1118]">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#151B26] px-4 py-2">
        <span className="font-mono text-[11.5px] text-[#9AA5B8]">
          {language || 'código'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium text-[#B8C2D1] transition-colors duration-150 hover:bg-white/[0.07] hover:text-[#34E2E4] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1]"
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
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-[1.65] text-[#E6ECF5]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function MarkdownRenderer({content}: MarkdownRendererProps) {
  return (
    <div className="reino-markdown text-[15px] leading-[1.72] text-white/95 break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({children}) => (
            <h1 className="mt-6 mb-3 text-[20px] font-semibold tracking-[-0.015em] text-white first:mt-0">
              {children}
            </h1>
          ),
          h2: ({children}) => (
            <h2 className="mt-5 mb-2.5 text-[17.5px] font-semibold tracking-[-0.01em] text-white first:mt-0">
              {children}
            </h2>
          ),
          h3: ({children}) => (
            <h3 className="mt-4 mb-2 text-[15.5px] font-semibold text-[#C7A653] first:mt-0">
              {children}
            </h3>
          ),
          p: ({children}) => (
            <p className="mb-3.5 last:mb-0 text-[#EDF2F9]">{children}</p>
          ),
          strong: ({children}) => (
            <strong className="font-semibold text-white">{children}</strong>
          ),
          em: ({children}) => (
            <em className="italic text-[#D4DCE8]">{children}</em>
          ),
          ul: ({children}) => (
            <ul className="my-3.5 space-y-1.5 pl-5 list-disc marker:text-[#08BFC1]">
              {children}
            </ul>
          ),
          ol: ({children}) => (
            <ol className="my-3.5 space-y-1.5 pl-5 list-decimal marker:text-[#08BFC1] marker:font-medium">
              {children}
            </ol>
          ),
          li: ({children}) => (
            <li className="pl-1 leading-[1.68] text-[#EDF2F9]">{children}</li>
          ),
          blockquote: ({children}) => (
            <blockquote className="my-4 rounded-xl border border-[#08BFC1]/22 bg-[#111722]/90 px-4 py-3 text-[14.5px] italic text-[#D2DBE8]">
              {children}
            </blockquote>
          ),
          hr: () => (
            <hr className="my-5 border-0 h-px bg-gradient-to-r from-transparent via-[#08BFC1]/35 to-transparent" />
          ),
          a: ({href, children}) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#34E2E4] underline decoration-[#08BFC1]/50 underline-offset-4 transition-colors hover:text-white hover:decoration-[#34E2E4]"
            >
              {children}
            </a>
          ),
          table: ({children}) => (
            <div className="my-4 overflow-x-auto rounded-xl border border-[#08BFC1]/20 bg-[#10151F]">
              <table className="w-full border-collapse text-left text-[13.5px] tabular-nums">
                {children}
              </table>
            </div>
          ),
          thead: ({children}) => (
            <thead className="border-b border-[#08BFC1]/25 bg-[#171E2B] text-[#34E2E4]">
              {children}
            </thead>
          ),
          th: ({children}) => (
            <th className="px-4 py-2.5 font-semibold whitespace-nowrap">{children}</th>
          ),
          td: ({children}) => (
            <td className="border-t border-white/[0.07] px-4 py-2.5 text-[#EDF2F9] align-top">
              {children}
            </td>
          ),
          pre: ({children}) => {
            const child = Array.isArray(children) ? children[0] : children;
            if (isValidElement<{className?: string; children?: ReactNode}>(child)) {
              const className = child.props.className ?? '';
              const match = /language-([\w-]+)/.exec(className);
              const language = match ? match[1] : '';
              const code = extractText(child.props.children).replace(/\n$/, '');
              return <CodeBlock language={language} code={code} />;
            }
            return <CodeBlock language="" code={extractText(children)} />;
          },
          code: ({className, children}) => {
            const isBlock = Boolean(className && className.includes('language-'));
            if (isBlock) {
              return <code className={className}>{children}</code>;
            }
            return (
              <code className="rounded-md border border-[#08BFC1]/25 bg-[#171E2B] px-1.5 py-0.5 font-mono text-[13px] text-[#34E2E4]">
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
