import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Copy } from 'lucide-react';
import { buttonVariants, cn } from '@unikit-bridge/ui';
import { highlightCode } from '../highlight';

type CopyState = 'idle' | 'copied' | 'error';

export async function copyText(value: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Clipboard API가 거부되거나 비보안 컨텍스트면 execCommand 폴백으로 전환한다.
    }
  }
  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

export function CopyButton({
  text,
  label = '복사',
  className,
  ariaLabel,
  disabled = false,
}: {
  text: string;
  label?: string;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
}) {
  const [state, setState] = useState<CopyState>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (disabled) return;
    const ok = await copyText(text);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    setState(ok ? 'copied' : 'error');
    timerRef.current = setTimeout(() => {
      setState('idle');
      timerRef.current = null;
    }, 2000);
  };

  const statusText = state === 'copied' ? '복사됨' : state === 'error' ? '복사 실패' : label;

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled}
      aria-label={ariaLabel ?? statusText}
      className={cn(
        'site-focusable cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
        buttonVariants({ variant: 'outline', size: 'sm' }),
        'h-7 gap-1.5 px-2.5 text-xs',
        state === 'copied' && 'border-foreground/40 text-foreground',
        state === 'error' && 'border-destructive/50 text-destructive',
        className,
      )}
    >
      {state === 'copied' ? (
        <Check className="size-3.5 shrink-0" aria-hidden />
      ) : state === 'error' ? (
        <AlertCircle className="size-3.5 shrink-0" aria-hidden />
      ) : (
        <Copy className="size-3.5 shrink-0" aria-hidden />
      )}
      <span>{statusText}</span>
    </button>
  );
}

export function CodeBlock({
  code,
  lang,
  title,
  className,
}: {
  code: string;
  lang?: string;
  title?: string;
  className?: string;
}) {
  const headerLabel = title ?? lang ?? 'text';
  return (
    <div className={cn('min-w-0 overflow-hidden rounded-lg border border-border bg-card', className)}>
      <div className="flex items-center justify-between gap-2 border-b border-border/70 bg-muted/40 px-3 py-1.5">
        <span className="site-mono min-w-0 truncate text-xs text-muted-foreground">{headerLabel}</span>
        <CopyButton text={code} ariaLabel={`${headerLabel} 코드 복사`} className="shrink-0" />
      </div>
      <pre className="overflow-x-auto bg-muted/20 px-3.5 py-3 text-xs leading-relaxed sm:text-[13px]">
        <code className="site-mono text-foreground">{highlightCode(code, lang)}</code>
      </pre>
    </div>
  );
}
