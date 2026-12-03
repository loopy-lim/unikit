import { useState } from 'react';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  cn,
} from '@unikit-bridge/ui';
import { useSiteTheme, type SiteRadius, type SiteThemePreset } from './site-theme';
import { RustraDemoTab, ScriptcaDemoTab, UiDemoTab } from './WorkbenchDemos';

const PRESETS: Array<{ id: SiteThemePreset; label: string; swatch: string }> = [
  { id: 'emerald', label: 'Emerald', swatch: 'hsl(162.9 93.5% 24.3%)' },
  { id: 'zinc', label: 'Zinc', swatch: 'hsl(240 5.9% 10%)' },
  { id: 'blue', label: 'Blue', swatch: 'hsl(221.2 83.2% 53.3%)' },
  { id: 'amber', label: 'Amber', swatch: 'hsl(26 90.5% 37.1%)' },
];

const RADII: Array<{ value: SiteRadius; label: string }> = [
  { value: '0rem', label: '0' },
  { value: '0.5rem', label: '0.5' },
  { value: '1rem', label: '1.0' },
];

export function LiveWorkbench() {
  const { preset, setPreset, radius, setRadius, colorScheme } = useSiteTheme();
  const [tab, setTab] = useState('ui');

  return (
    <Card className="workbench-card gap-0 overflow-hidden py-0 shadow-xs">
      <CardHeader className="gap-3 border-b border-border bg-muted/40 px-4 py-3.5 sm:px-5">
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-foreground">라이브 워크벤치</span>
            <Badge variant="outline" className="site-mono text-[11px]">
              @unikit-bridge/ui
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="실시간 테마 프리셋">
            {PRESETS.map(item => {
              const active = preset === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreset(item.id)}
                  aria-pressed={active}
                  className={cn(
                    'site-focusable inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2 text-xs font-medium transition-colors',
                    active
                      ? 'border-primary bg-background text-foreground'
                      : 'border-transparent text-muted-foreground hover:bg-background/70 hover:text-foreground',
                  )}
                >
                  <span
                    aria-hidden
                    className="size-2.5 rounded-full border border-border"
                    style={{
                      backgroundColor:
                        item.id === 'zinc' && colorScheme === 'dark' ? 'hsl(0 0% 98%)' : item.swatch,
                    }}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <span className="mx-0.5 hidden h-4 w-px bg-border sm:inline-block" aria-hidden />
            <div className="hidden items-center gap-1 sm:flex" role="group" aria-label="모서리 반경">
              {RADII.map(opt => {
                const active = radius === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRadius(opt.value)}
                    aria-pressed={active}
                    className={cn(
                      'site-focusable h-7 cursor-pointer rounded-md border px-1.5 text-[11px] font-medium transition-colors',
                      active
                        ? 'border-primary bg-background text-foreground'
                        : 'border-transparent text-muted-foreground hover:bg-background/70 hover:text-foreground',
                    )}
                  >
                    r:{opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-4 py-4 sm:px-5 sm:py-5">
        <Tabs value={tab} onValueChange={setTab} className="w-full gap-4">
          <TabsList className="w-full">
            <TabsTrigger value="ui" className="flex-1">
              UniKit UI
            </TabsTrigger>
            <TabsTrigger value="rustra" className="flex-1">
              rustra
            </TabsTrigger>
            <TabsTrigger value="scriptca" className="flex-1">
              scriptca
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ui" className="mt-0">
            <UiDemoTab />
          </TabsContent>
          <TabsContent value="rustra" className="mt-0">
            <RustraDemoTab />
          </TabsContent>
          <TabsContent value="scriptca" className="mt-0">
            <ScriptcaDemoTab />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
