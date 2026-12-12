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
  const previousFocus = document.activeElement;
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
    if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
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
    <>
      <button
        type="button"
        onClick={handleCopy}
        disabled={disabled}
        aria-label={ariaLabel ?? label}
        data-copy-state={state}
        className={cn(
          'site-focusable cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
          buttonVariants({ variant: 'outline', size: 'sm' }),
          'min-h-11 gap-1.5 px-2.5 text-sm',
          state === 'copied' && 'border-foreground/40 text-foreground',
          state === 'error' && 'border-destructive/50 text-destructive',
          className,
        )}
      >
        {state === 'copied' ? <Check className="size-3.5 shrink-0" aria-hidden /> :
          state === 'error' ? <AlertCircle className="size-3.5 shrink-0" aria-hidden /> : <Copy className="size-3.5 shrink-0" aria-hidden />}
        <span aria-hidden>{statusText}</span>
      </button>
      <span className="sr-only" role="status">{state !== 'idle' ? `${ariaLabel ?? label}: ${statusText}` : ''}</span>
    </>
  );
}

export function CodeBlock({
  code,
  lang,
  title,
  className,
  wrap = false,
  defaultWrap = false,
}: {
  code: string;
  lang?: string;
  title?: string;
  className?: string;
  wrap?: boolean;
  defaultWrap?: boolean;
}) {
  const [wrapped, setWrapped] = useState(wrap || defaultWrap);
  const headerLabel = title ?? lang ?? '텍스트';
  return (
    <div className={cn('min-w-0 border-y border-border', className)}>
      <div className="code-header">
        <span>{headerLabel}</span>
        <div>
          {!wrap && <button type="button" aria-pressed={wrapped} className="site-focusable code-wrap" onClick={() => setWrapped(value => !value)}>줄바꿈</button>}
          <CopyButton text={code} ariaLabel={`${headerLabel} 복사`} className="shrink-0" />
        </div>
      </div>
      <pre tabIndex={wrapped ? undefined : 0} aria-label={wrapped ? undefined : headerLabel} className={cn('site-focusable code-body', lang && 'ink-code', wrapped && 'code-body-wrapped')}>
        <code className="site-mono">{highlightCode(code, lang)}</code>
      </pre>
    </div>
  );
}
