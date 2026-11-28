import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Boxes,
  Copy,
  FileText,
  Layers,
  Moon,
  Palette,
  Search,
  Sun,
  Terminal,
  Wrench,
} from 'lucide-react';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  Kbd,
  KbdGroup,
} from '@unikit-bridge/ui';
import { GITHUB_URL, MCP_PACKAGE, PROJECTS } from '../site';
import { copyText } from './CopyButton';
import { PRESET_META, PRESET_ORDER, getSwatchHsl, useSiteTheme } from './site-theme';

const SECTION_COMMANDS = [
  { id: 'architecture', label: '구조', shortcut: '1', keywords: ['architecture', '구조', '계층', '비교'] },
  { id: 'projects', label: '제품', shortcut: '2', keywords: ['projects', '제품', 'ui', 'rustra', 'scriptca'] },
  { id: 'setup', label: '빠른 도입', shortcut: '3', keywords: ['setup', '도입', '플래너', 'install'] },
  { id: 'mcp', label: 'MCP 서버', shortcut: '4', keywords: ['mcp', 'agent', 'claude'] },
  { id: 'ci', label: 'CI 상태', shortcut: '5', keywords: ['ci', 'actions', '상태'] },
  { id: 'shortcuts', label: '단축 경로 · 숏컷', shortcut: '6', keywords: ['shortcut', 'alias', '단축', '숏컷'] },
] as const;

export function CommandPaletteTrigger() {
  const { setCommandOpen } = useSiteTheme();

  return (
    <button
      type="button"
      onClick={() => setCommandOpen(true)}
      aria-label="빠른 탐색 열기 (단축키 Command+K)"
      className="site-focusable inline-flex size-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-muted/40 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:w-auto sm:px-2.5"
    >
      <Search className="size-3.5 shrink-0" aria-hidden />
      <span className="hidden sm:inline">검색</span>
      <KbdGroup className="hidden md:flex">
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    </button>
  );
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { colorScheme, toggleColorScheme, setPreset, cyclePreset } = useSiteTheme();
  const [hasOpened, setHasOpened] = useState(open);

  useEffect(() => {
    if (open) setHasOpened(true);
  }, [open]);

  if (!hasOpened && !open) return null;

  const jumpTo = (id: string) => {
    onOpenChange(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const openExternal = (url: string) => {
    onOpenChange(false);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="UniKit 빠른 이동" className="max-w-lg">
      <Command className="h-auto">
        <CommandInput autoFocus placeholder="섹션, 단축 경로, 테마 검색..." />
        <CommandList className="max-h-80">
          <CommandEmpty>일치하는 항목이 없습니다.</CommandEmpty>
          <CommandGroup heading="섹션 이동">
            {SECTION_COMMANDS.map((item) => (
              <CommandItem
                key={item.id}
                value={item.label}
                keywords={[...item.keywords]}
                onSelect={() => jumpTo(item.id)}
              >
                <Layers className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="flex-1 text-sm text-popover-foreground">{item.label}</span>
                <CommandShortcut>{item.shortcut}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="단축 경로 · 링크">
            {PROJECTS.map((p) => (
              <CommandItem
                key={p.id}
                value={`${p.aliasPath} ${p.name}`}
                keywords={[p.id, p.name, p.aliasPath, p.aliasTarget]}
                onSelect={() => {
                  if (p.site) openExternal(p.site);
                }}
              >
                <Boxes className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="site-mono flex-1 text-xs text-popover-foreground">
                  /{p.id} → {p.aliasTarget.replace('https://', '')}
                </span>
                <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
              </CommandItem>
            ))}
            <CommandItem
              value="/llms.txt 레시피"
              keywords={['llms', 'recipe', 'agent']}
              onSelect={() => {
                onOpenChange(false);
                window.location.href = '/llms.txt';
              }}
            >
              <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="site-mono flex-1 text-xs text-popover-foreground">/llms.txt</span>
            </CommandItem>
            <CommandItem
              value="GitHub 저장소"
              keywords={['github', 'repo', 'source']}
              onSelect={() => openExternal(GITHUB_URL)}
            >
              <Wrench className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="flex-1 text-sm text-popover-foreground">GitHub</span>
              <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="빠른 실행 · 테마">
            <CommandItem
              value="MCP 등록 명령 복사"
              keywords={['mcp', 'copy', 'claude', 'install']}
              onSelect={() => {
                void copyText(MCP_PACKAGE.cliCommand);
                onOpenChange(false);
              }}
            >
              <Copy className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="flex-1 text-sm text-popover-foreground">MCP 등록 명령 복사</span>
              <Terminal className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            </CommandItem>
            <CommandItem
              value="다크 라이트 모드 전환"
              keywords={['dark', 'light', 'theme', 'mode']}
              onSelect={() => {
                toggleColorScheme();
                onOpenChange(false);
              }}
            >
              {colorScheme === 'dark' ? (
                <Sun className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              ) : (
                <Moon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              )}
              <span className="flex-1 text-sm text-popover-foreground">
                {colorScheme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
              </span>
              <CommandShortcut>D</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="컬러 프리셋 순환"
              keywords={['color', 'preset', 'cycle', '컬러']}
              onSelect={() => {
                cyclePreset();
                onOpenChange(false);
              }}
            >
              <Palette className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="flex-1 text-sm text-popover-foreground">컬러 프리셋 순환</span>
              <CommandShortcut>T</CommandShortcut>
            </CommandItem>
            {PRESET_ORDER.map((key) => (
              <CommandItem
                key={key}
                value={`${PRESET_META[key].label} 프리셋 적용`}
                keywords={['preset', 'color', key, PRESET_META[key].label]}
                onSelect={() => {
                  setPreset(key);
                  onOpenChange(false);
                }}
              >
                <span
                  aria-hidden
                  className="size-3.5 shrink-0 rounded-full border border-border/60"
                  style={{ backgroundColor: `hsl(${getSwatchHsl(key, colorScheme)})` }}
                />
                <span className="flex-1 text-sm text-popover-foreground">{PRESET_META[key].label} 프리셋</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
