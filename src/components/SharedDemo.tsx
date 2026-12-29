import { ArrowRight, Check, CodeXml, FileText, Globe, Monitor, Pencil, RotateCcw, Smartphone } from 'lucide-react';
import { Button, Input, ToggleGroup, ToggleGroupItem } from '@unikit-bridge/ui';
import { Text } from '@unikit-bridge/ui/primitives';
import { followSection } from '../navigation';
import { SHELL } from '../site';
import './shared-demo.css';

const platforms = [
  { id: 'web', name: '웹', icon: Globe, notes: ['기차표 예매', '숙소 예약'] },
  { id: 'mobile', name: '모바일', icon: Smartphone, notes: ['산책 코스', '카페 목록'] },
  { id: 'desktop', name: '데스크톱', icon: Monitor, notes: ['사진 정리', '여행 경비'] },
];

export const demoColors = [
  { name: '파랑', value: '#3159EF', hue: 0 },
  { name: '초록', value: '#02785B', hue: -90 },
  { name: '보라', value: '#7439CE', hue: 45 },
  { name: '주황', value: '#BB450B', hue: 160 },
];
type DemoColor = typeof demoColors[number];
export const initialTitle = '여행 메모';

type SharedDemoProps = {
  color: DemoColor;
  onColorChange: (color: DemoColor) => void;
  title: string;
  onTitleChange: (title: string) => void;
};

export function SharedDemo({ color, onColorChange, title, onTitleChange }: SharedDemoProps) {
  function reset() {
    onTitleChange(initialTitle);
    onColorChange(demoColors[0]);
  }

  return (
    <section id="top" className={`${SHELL} shared-demo`}>
      <div className="demo-intro">
        <h1 data-section-heading tabIndex={-1}>React 화면 하나로<br /><em>세 가지 앱을.</em></h1>
        <div className="demo-paths">
          <p>웹에서 만든 화면과 로직을 Expo 모바일 앱과 Tauri 데스크톱 앱에서 공유하세요.</p>
          <div className="launch-actions">
            <a className="launch-start site-focusable" href="/#quickstart" onClick={followSection}>Starter로 시작 <ArrowRight size={17} aria-hidden /></a>
            <a className="launch-demo site-focusable" href="/engine">React Native용 Engine <ArrowRight size={17} aria-hidden /></a>
          </div>
        </div>
      </div>
      <div id="demo">
        <div className="demo-controls">
          <h2 data-section-heading tabIndex={-1} id="edit-hint">제목과 색상을 바꿔 보세요</h2>
          <Button variant="ghost" className="site-focusable demo-reset" onPress={reset}>
            <RotateCcw size={15} aria-hidden />초기화
          </Button>
        </div>
        <div className="demo-bench playground">
          <div className="shared-code play-source site-mono">
            <div className="play-file"><CodeXml size={18} aria-hidden /> packages/app-ui/index.jsx</div>
            <div className="code-lines">
              <div><b>1</b>&lt;<span>Text</span> style=&#123;&#123;</div>
              <div><b>2</b>　color: <em>'{color.value}'</em></div>
              <div><b>3</b>&#125;&#125;&gt;</div>
              <div><b>4</b>　<label className="title-editor">
                <Input aria-label="메모 앱 제목" aria-describedby="edit-hint" maxLength={12} value={title}
                  className="border-0 bg-transparent shadow-none focus:ring-0" onChangeText={onTitleChange} />
                <Pencil size={14} aria-hidden />
              </label></div>
              <div><b>5</b>&lt;/<span>Text</span>&gt;</div>
            </div>
            <ToggleGroup type="single" className="color-options" accessibilityLabel="제목 색상" value={color.value}
              onValueChange={value => {
                const choice = demoColors.find(option => option.value === value);
                if (choice) onColorChange(choice);
              }}>
              {demoColors.map(option => (
                <ToggleGroupItem key={option.value} value={option.value} accessibilityLabel={option.name} className="site-focusable">
                  <span style={{ background: option.value }}>{option === color && <Check size={15} aria-hidden />}</span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <div className="demo-devices play-canvas" role="group" aria-label="웹, 모바일, 데스크톱 브라우저 미리보기">
            {platforms.map(({ id, name, icon: Icon, notes }) => (
              <figure key={id} className={`preview-${id}`}>
                <figcaption><Icon size={16} aria-hidden />{name}</figcaption>
                <div className="notes-preview">
                  <div className="window-bar" aria-hidden><i /><i /><i /></div>
                  <div className="notes-list">
                    <Text className="note-title" style={{ color: color.value }}>{title}</Text>
                    {notes.map(note => <span className="note-item" key={note}><FileText size={14} aria-hidden />{note}</span>)}
                  </div>
                </div>
              </figure>
            ))}
          </div>
        </div>
        <div className="demo-caption flex flex-wrap items-center justify-between gap-x-4">
          <p>브라우저 미리보기 · 제목과 색상만 공유하고, 메모는 앱마다 따로 저장합니다.</p>
          <a href="/#proof" className="play-next site-focusable" onClick={followSection}>실제 앱 화면 보기 <ArrowRight size={16} aria-hidden /></a>
        </div>
      </div>
    </section>
  );
}
