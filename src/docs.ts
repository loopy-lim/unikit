export const groups = [
  { title: '시작하기', items: [
    ['README', '첫 메모 앱 만들기'],
    ['engine', 'UniKit Engine'],
    ['platforms', 'Expo와 Tauri'],
    ['cli', 'Starter CLI'],
    ['agents', 'MCP 연결'],
  ] },
  { title: '앱 개발', items: [
    ['architecture', '아키텍처'],
    ['shared', '공유 화면과 코어'],
    ['service', '요청 접수 서비스 실습'],
    ['native', '독립 네이티브 코어'],
  ] },
  { title: 'UniKit UI', items: [
    ['api', '컴포넌트 API'],
    ['registry', 'UI 레지스트리'],
  ] },
  { title: '배포와 운영', items: [
    ['updates', 'OTA 게시와 복구'],
    ['ota', 'OTA 상세 설정'],
    ['troubleshooting', '문제 해결'],
  ] },
  { title: '참고 자료', items: [
    ['compatibility', '검증 기록'],
    ['decisions', '설계 결정'],
    ['upstreams', '패키지 조사'],
  ] },
];

export const topics = groups.flatMap(group => group.items.map(([id, title]) => ({
  id, title, group: group.title, href: id === 'README' ? '/docs' : `/docs?topic=${id}`,
})));

export const searchKey = (text: string) => text.toLowerCase().replace(/[\s-]/g, '');

export function componentIndex(source: string) {
  const [intro, ...sections] = source.split(/\n(?=## )/);
  const entries = sections.map((section) => {
    const name = section.slice(3, section.indexOf('\n'));
    return { name, section, id: name.toLowerCase().replaceAll(' ', '-'), search: searchKey(section) };
  });
  return { intro, entries };
}

export function sectionId(text: string) {
  return text.trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-');
}

export function chapterIndex(id: string, source: string) {
  if (id === 'api') return componentIndex(source).entries.map(entry => ({
    title: entry.name, suffix: `&component=${encodeURIComponent(entry.id)}`, search: entry.search,
  }));
  return source.split(/\n(?=## )/).map((section, index) => {
    const title = section.split('\n', 1)[0].replace(/^#+ /, '');
    return { title, suffix: index ? `#${sectionId(title)}` : '', search: searchKey(section) };
  });
}
