import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Check, Moon, RotateCcw, Sun } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  UnikitThemeProvider,
  cn,
  darkTokens,
  lightTokens,
  themePresets,
  useUnikitTheme,
  type PresetKey,
} from '@unikit-bridge/ui';
import { CommandPalette } from './CommandPalette';

export type SiteThemePreset = 'zinc' | 'blue' | 'emerald' | 'amber';
export type SiteRadius = '0rem' | '0.3rem' | '0.5rem' | '0.75rem' | '1rem';

export const PRESET_ORDER: SiteThemePreset[] = ['zinc', 'blue', 'emerald', 'amber'];

export const PRESET_META: Record<SiteThemePreset, { label: string; swatchHsl: string }> = {
  zinc: { label: 'Zinc', swatchHsl: '240 5.9% 10%' },
  blue: { label: 'Blue', swatchHsl: '221.2 83.2% 53.3%' },
  emerald: { label: 'Emerald', swatchHsl: '162.9 93.5% 24.3%' },
  amber: { label: 'Amber', swatchHsl: '26 90.5% 37.1%' },
};

export function getSwatchHsl(key: SiteThemePreset, scheme: 'light' | 'dark'): string {
  return key === 'zinc' && scheme === 'dark' ? '0 0% 98%' : PRESET_META[key].swatchHsl;
}

const RADIUS_OPTIONS: Array<{ value: SiteRadius; label: string }> = [
  { value: '0rem', label: '0' },
  { value: '0.3rem', label: '0.3' },
  { value: '0.5rem', label: '0.5' },
  { value: '0.75rem', label: '0.75' },
  { value: '1rem', label: '1.0' },
];

const COLOR_SCHEME_STORAGE_KEY = 'unikit-theme';
const PRESET_STORAGE_KEY = 'unikit-theme-preset';
const RADIUS_STORAGE_KEY = 'unikit-theme-radius';

const SECTION_IDS = ['architecture', 'projects', 'setup', 'mcp', 'ci', 'shortcuts'] as const;
const TOKEN_KEYS = Object.keys(lightTokens) as Array<keyof typeof lightTokens>;

type SiteThemeContextValue = {
  colorScheme: 'light' | 'dark';
  setColorScheme: (next: 'light' | 'dark') => void;
  toggleColorScheme: () => void;
  preset: SiteThemePreset;
  setPreset: (next: SiteThemePreset) => void;
  cyclePreset: () => void;
  radius: SiteRadius;
  setRadius: (next: SiteRadius) => void;
  resetTheme: () => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
};

const SiteThemeContext = createContext<SiteThemeContextValue | null>(null);

export function useSiteTheme(): SiteThemeContextValue {
  const ctx = useContext(SiteThemeContext);
  if (!ctx) {
    throw new Error('useSiteTheme는 SiteThemeProvider 내부에서만 사용할 수 있습니다.');
  }
  return ctx;
}

function getTokensForPreset(preset: SiteThemePreset, scheme: 'light' | 'dark') {
  if (preset === 'zinc') {
    return scheme === 'dark' ? darkTokens : lightTokens;
  }
  const key = preset as PresetKey;
  return scheme === 'dark' ? themePresets[key].dark : themePresets[key].light;
}

function applyRootTokens(preset: SiteThemePreset, radius: SiteRadius, scheme: 'light' | 'dark') {
  if (typeof document === 'undefined') return;
  const rootStyle = document.documentElement.style;
  if (preset === 'zinc' && radius === '0.5rem') {
    for (const key of TOKEN_KEYS) {
      rootStyle.removeProperty(key);
    }
    return;
  }
  const tokens = getTokensForPreset(preset, scheme);
  for (const key of TOKEN_KEYS) {
    rootStyle.setProperty(key, key === '--radius' ? radius : `hsl(${tokens[key]})`);
  }
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  );
}

function SiteThemeBridge({ children }: { children: ReactNode }) {
  const { colorScheme, setColorScheme, toggleColorScheme } = useUnikitTheme();
  const [preset, setPresetState] = useState<SiteThemePreset>('zinc');
  const [radius, setRadiusState] = useState<SiteRadius>('0.5rem');
  const [commandOpen, setCommandOpen] = useState(false);
  const commandOpenRef = useRef(commandOpen);
  commandOpenRef.current = commandOpen;

  useEffect(() => {
    try {
      const savedPreset = window.localStorage.getItem(PRESET_STORAGE_KEY);
      if (
        savedPreset === 'blue' ||
        savedPreset === 'emerald' ||
        savedPreset === 'amber' ||
        savedPreset === 'zinc'
      ) {
        setPresetState(savedPreset);
      }
      const savedRadius = window.localStorage.getItem(RADIUS_STORAGE_KEY);
      if (
        savedRadius === '0rem' ||
        savedRadius === '0.3rem' ||
        savedRadius === '0.5rem' ||
        savedRadius === '0.75rem' ||
        savedRadius === '1rem'
      ) {
        setRadiusState(savedRadius);
      }
    } catch {
      // storage 접근 불가 환경 무시
    }
  }, []);

  useEffect(() => {
    applyRootTokens(preset, radius, colorScheme);
  }, [preset, radius, colorScheme]);

  const setPreset = useCallback((next: SiteThemePreset) => {
    setPresetState(next);
    try {
      window.localStorage.setItem(PRESET_STORAGE_KEY, next);
    } catch {
      // storage 접근 불가 환경 무시
    }
  }, []);

  const cyclePreset = useCallback(() => {
    setPresetState((prev) => {
      const next = PRESET_ORDER[(PRESET_ORDER.indexOf(prev) + 1) % PRESET_ORDER.length];
      try {
        window.localStorage.setItem(PRESET_STORAGE_KEY, next);
      } catch {
        // storage 접근 불가 환경 무시
      }
      return next;
    });
  }, []);

  const setRadius = useCallback((next: SiteRadius) => {
    setRadiusState(next);
    try {
      window.localStorage.setItem(RADIUS_STORAGE_KEY, next);
    } catch {
      // storage 접근 불가 환경 무시
    }
  }, []);

  const resetTheme = useCallback(() => {
    setPreset('zinc');
    setRadius('0.5rem');
  }, [setPreset, setRadius]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || isEditableTarget(event.target)) {
        return;
      }
      if (commandOpenRef.current) return;

      if (event.key === '/') {
        event.preventDefault();
        setCommandOpen(true);
        return;
      }
      const lower = event.key.toLowerCase();
      if (lower === 'd') {
        toggleColorScheme();
        return;
      }
      if (lower === 't') {
        cyclePreset();
        return;
      }
      if (/^[1-6]$/.test(event.key)) {
        const targetId = SECTION_IDS[Number(event.key) - 1];
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleColorScheme, cyclePreset]);

  const value = useMemo<SiteThemeContextValue>(
    () => ({
      colorScheme,
      setColorScheme,
      toggleColorScheme,
      preset,
      setPreset,
      cyclePreset,
      radius,
      setRadius,
      resetTheme,
      commandOpen,
      setCommandOpen,
    }),
    [
      colorScheme,
      setColorScheme,
      toggleColorScheme,
      preset,
      setPreset,
      cyclePreset,
      radius,
      setRadius,
      resetTheme,
      commandOpen,
    ],
  );

  return (
    <SiteThemeContext.Provider value={value}>
      {children}
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </SiteThemeContext.Provider>
  );
}

export function SiteThemeProvider({ children }: { children: ReactNode }) {
  return (
    <UnikitThemeProvider storageKey={COLOR_SCHEME_STORAGE_KEY}>
      <SiteThemeBridge>{children}</SiteThemeBridge>
    </UnikitThemeProvider>
  );
}

export function ThemeCustomizer() {
  const { colorScheme, setColorScheme, preset, setPreset, radius, setRadius, resetTheme } = useSiteTheme();

  return (
    <Popover>
      <PopoverTrigger
        accessibilityLabel="컬러 프리셋 설정"
        className="site-focusable inline-flex h-8 shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md border border-border bg-background px-2 text-xs font-medium text-foreground transition-colors hover:bg-accent sm:px-2.5"
      >
        <span
          aria-hidden
          className="size-3 shrink-0 rounded-full border border-border/80"
          style={{ backgroundColor: `hsl(${getSwatchHsl(preset, colorScheme)})` }}
        />
        <span className="hidden text-xs font-medium text-foreground sm:inline">테마</span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 max-w-[calc(100vw-24px)] space-y-3.5 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-popover-foreground">컬러 · 스타일</span>
          <button
            type="button"
            onClick={resetTheme}
            aria-label="테마 초기화"
            className="site-focusable flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3.5" aria-hidden />
          </button>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">프리셋</span>
          <div className="grid grid-cols-2 gap-1.5">
            {PRESET_ORDER.map((key) => {
              const item = PRESET_META[key];
              const selected = preset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreset(key)}
                  className={cn(
                    'site-focusable flex h-8 cursor-pointer items-center gap-2 rounded-md border px-2.5 text-xs font-medium transition-colors',
                    selected
                      ? 'border-foreground bg-accent text-accent-foreground'
                      : 'border-border bg-background text-foreground hover:bg-accent/60',
                  )}
                >
                  <span
                    aria-hidden
                    className="flex size-4 shrink-0 items-center justify-center rounded-full border border-border/60"
                    style={{ backgroundColor: `hsl(${getSwatchHsl(key, colorScheme)})` }}
                  >
                    {selected && (
                      <Check
                        className={cn('size-2.5', key === 'zinc' && colorScheme === 'dark' ? 'text-zinc-900' : 'text-white')}
                        aria-hidden
                      />
                    )}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">모서리 (Radius)</span>
          <div className="grid grid-cols-5 gap-1.5">
            {RADIUS_OPTIONS.map((option) => {
              const selected = radius === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRadius(option.value)}
                  className={cn(
                    'site-focusable h-8 cursor-pointer rounded-md border text-xs font-medium transition-colors',
                    selected
                      ? 'border-foreground bg-accent text-accent-foreground'
                      : 'border-border bg-background text-foreground hover:bg-accent/60',
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">화면 모드</span>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setColorScheme('light')}
              className={cn(
                'site-focusable flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md border text-xs font-medium transition-colors',
                colorScheme === 'light'
                  ? 'border-foreground bg-accent text-accent-foreground'
                  : 'border-border bg-background text-foreground hover:bg-accent/60',
              )}
            >
              <Sun className="size-3.5" aria-hidden />
              <span>라이트</span>
            </button>
            <button
              type="button"
              onClick={() => setColorScheme('dark')}
              className={cn(
                'site-focusable flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md border text-xs font-medium transition-colors',
                colorScheme === 'dark'
                  ? 'border-foreground bg-accent text-accent-foreground'
                  : 'border-border bg-background text-foreground hover:bg-accent/60',
              )}
            >
              <Moon className="size-3.5" aria-hidden />
              <span>다크</span>
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** 라이트/다크 토글 — UnikitThemeProvider(storageKey="unikit-theme") 기준. */
export function ThemeToggle() {
  const { colorScheme, toggleColorScheme } = useUnikitTheme();
  const isDark = colorScheme === 'dark';
  return (
    <button
      type="button"
      onClick={toggleColorScheme}
      aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
      aria-pressed={isDark}
      className="site-focusable inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {isDark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
    </button>
  );
}
