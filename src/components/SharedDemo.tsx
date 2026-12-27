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
    <section id="demo" className="shared-demo">
      <div className={SHELL}>
        <div className="demo-intro">
          <div>
            <h2 className="showcase-heading" data-section-heading tabIndex={-1}>한 곳을 바꾸면, 세 화면이 함께.</h2>
            <p className="showcase-description mt-2" id="edit-hint">코드에서 제목과 색상을 바꿔 보세요.</p>
          </div>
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
          <p>브라우저 미리보기입니다. 메모는 앱마다 따로 저장합니다.</p>
          <a href="/#quickstart" className="play-next site-focusable" onClick={followSection}>메모 앱 직접 만들기 <ArrowRight size={16} aria-hidden /></a>
        </div>
      </div>
    </section>
  );
}
