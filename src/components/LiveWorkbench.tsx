import { CodeXml } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@unikit-bridge/ui';
import type { Project } from '../site';
import { ThemeCustomizer } from './site-theme';
import { RustraDemoTab, ScriptcaDemoTab, UiDemoTab } from './WorkbenchDemos';

const demos = {
  ui: { title: '컴포넌트 미리보기', Example: UiDemoTab },
  rustra: { title: '호출 미리보기 · JavaScript 모의 계산', Example: RustraDemoTab },
  scriptca: { title: '대상별 코드 미리보기', Example: ScriptcaDemoTab },
};

export function LiveWorkbench({ product }: { product: Project['id'] }) {
  const { title, Example } = demos[product];
  return (
    <Card className="workbench-card min-w-0 gap-0 py-0">
      <CardHeader className="flex-row items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-3 sm:px-6">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <CodeXml size={17} className="shrink-0 text-primary" aria-hidden /> {title}
        </span>
        {product === 'ui' && <ThemeCustomizer />}
      </CardHeader>
      <CardContent className="min-w-0 p-4 sm:p-6"><Example /></CardContent>
    </Card>
  );
}
