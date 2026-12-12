import { useEffect, useRef, useState } from 'react';
import { Button, inputVariants } from '@unikit-bridge/ui';
import { ArrowRight, Globe, Monitor, Pause, Play, RotateCcw, Smartphone, Volume2, VolumeX } from 'lucide-react';
import webNarration from '../assets/story-web.mp3';
import mobileNarration from '../assets/story-mobile.mp3';
import desktopNarration from '../assets/story-desktop.mp3';
import { followSection } from '../navigation';
import { SHELL } from '../site';
import './starter-story.css';

const scenes = [
  {
    id: 'web', label: '웹', icon: Globe, narration: webNarration, seconds: 8,
    title: '금요일, 여행을 준비해요',
    text: '주말엔 강릉에 가요. 웹에서 만든 메모 앱에 첫 할 일을 적어요. “기차표 예매하기.”',
    note: '기차표 예매하기',
  },
  {
    id: 'mobile', label: '모바일', icon: Smartphone, narration: mobileNarration, seconds: 8,
    title: '토요일, 바다에 도착했어요',
    text: '휴대폰으로 같은 화면을 열고 “파도 소리 녹음하기”를 적어요.',
    note: '파도 소리 녹음하기',
  },
  {
    id: 'desktop', label: '데스크톱', icon: Monitor, narration: desktopNarration, seconds: 8.75,
    title: '일요일, 다시 책상 앞에',
    text: '컴퓨터엔 “여행 사진 정리하기”를 남겨요. 화면 코드는 같아도 메모는 앱마다 따로 저장돼요.',
    note: '여행 사진 정리하기',
  },
];

type Playback = 'ready' | 'playing' | 'paused' | 'selected' | 'finished';

function NotesWindow({ scene }: { scene: typeof scenes[number] }) {
  return (
    <div className="story-stage" aria-hidden inert>
      <div className="story-window">
        <div className="story-chrome">
          <span className="story-dots" />
          <span className="story-address site-mono">localhost</span>
          <span className="story-app-name">Notes · Tauri</span>
        </div>
        <div className="story-notes" key={scene.id}>
          <strong>Notes</strong>
          <div className={inputVariants({ className: 'story-input' })}>
            <span>{scene.note}</span>
          </div>
          <Button className="story-add">Add note</Button>
          <div className="story-saved">
            {scene.note}
            <div className="mt-2 flex gap-2">
              <Button variant="outline" size="sm">Edit</Button>
              <Button variant="outline" size="sm">Delete</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StarterStory() {
  const section = useRef<HTMLElement>(null);
  const startedAt = useRef(0);
  const elapsed = useRef(0);
  const [index, setIndex] = useState(0);
  const [playback, setPlayback] = useState<Playback>('ready');
  const [voice, setVoice] = useState<AudioContext | null>(null);
  const [voiceError, setVoiceError] = useState(false);
  const scene = scenes[index];
  const playing = playback === 'playing';
  const finished = playback === 'finished';
  const Control = playing ? Pause : finished ? RotateCcw : Play;

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const pause = () => setPlayback(state => state === 'playing' ? 'paused' : state);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.1) pause();
      else if (entry.intersectionRatio >= 0.6 && !motion.matches && !document.hidden) {
        setPlayback(state => state === 'ready' ? 'playing' : state);
      }
    }, { rootMargin: '-64px 0px 0px', threshold: [0.1, 0.6] });
    observer.observe(section.current!);
    document.addEventListener('visibilitychange', pause);
    motion.addEventListener('change', pause);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', pause);
      motion.removeEventListener('change', pause);
    };
  }, []);

  useEffect(() => {
    if (playback === 'paused') return;
    if (playback !== 'playing') {
      elapsed.current = 0;
      return;
    }
    startedAt.current = performance.now() - elapsed.current;
    let completed = false;
    const timer = window.setTimeout(() => {
      completed = true;
      if (index === scenes.length - 1) setPlayback('finished');
      else setIndex(index + 1);
    }, scene.seconds * 1000 - elapsed.current);
    return () => {
      clearTimeout(timer);
      elapsed.current = completed ? 0 : performance.now() - startedAt.current;
    };
  }, [playback, index, scene.seconds]);

  useEffect(() => () => { void voice?.close(); }, [voice]);

  useEffect(() => {
    if (!voice) return;
    if (!playing) {
      void voice.suspend();
      return;
    }
    const controller = new AbortController();
    const source = voice.createBufferSource();
    async function narrate(context: AudioContext) {
      await context.resume();
      const response = await fetch(scene.narration, { signal: controller.signal });
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      if (controller.signal.aborted) return;
      source.buffer = buffer;
      source.connect(context.destination);
      source.start(0, (performance.now() - startedAt.current) / 1000);
    }
    narrate(voice).catch(() => {
      if (controller.signal.aborted) return;
      setVoiceError(true);
      setVoice(null);
    });
    return () => {
      controller.abort();
      if (source.buffer) source.stop();
      source.disconnect();
    };
  }, [scene, voice, playing]);

  function play() {
    if (finished) setIndex(0);
    setPlayback('playing');
  }

  return (
    <section id="story" ref={section} aria-label="Starter 메모 앱 미리 보기" data-scene={scene.id} data-playback={playback}>
      <div className="story-coast" aria-hidden>
        <div key={scene.id} className="story-train" style={{ animationDuration: `${scene.seconds}s` }} />
      </div>
      <div className={`${SHELL} story-layout`}>
        <div className="story-copy">
          <h2 className="site-mono text-sm" data-section-heading tabIndex={-1}>UniKit Starter · 메모 앱 미리 보기</h2>
          <div className="story-chapters" role="group" aria-label="장면 선택">
            {scenes.map(({ id, label, icon: Icon }, i) => (
              <button
                key={id}
                className="site-focusable"
                aria-current={i === index ? 'step' : undefined}
                onClick={() => { setIndex(i); setPlayback('selected'); }}
              >
                <Icon size={16} aria-hidden /> {label}
              </button>
            ))}
          </div>
          <div aria-live={playing ? 'off' : 'polite'} aria-atomic="true" className="story-script">
            {scenes.map(item => (
              <div key={item.id} aria-hidden={item !== scene}>
                <h3 className="showcase-heading">{item.title}</h3>
                <p className="showcase-description mt-3">{item.text}</p>
              </div>
            ))}
          </div>
          <div className="story-controls">
            <button
              className="site-focusable"
              aria-label={playing ? '일시 정지' : finished ? '다시 재생' : '이야기 재생'}
              onClick={() => playing ? setPlayback('paused') : play()}
            >
              <Control size={17} aria-hidden />
            </button>
            <button
              className="site-focusable"
              aria-pressed={!!voice}
              onClick={() => {
                if (voice) return setVoice(null);
                play();
                try {
                  setVoice(new AudioContext());
                  setVoiceError(false);
                } catch {
                  setVoiceError(true);
                }
              }}
            >
              {voice ? <Volume2 size={17} aria-hidden /> : <VolumeX size={17} aria-hidden />} AI 음성 해설
            </button>
            <a href="/#quickstart" onClick={followSection} className="site-focusable">
              직접 만들기 <ArrowRight size={16} aria-hidden />
            </a>
          </div>
          <p role="status" className="story-status">{voiceError && '음성을 재생할 수 없어 자막으로 이어갑니다.'}</p>
        </div>
        <NotesWindow scene={scene} />
      </div>
    </section>
  );
}
