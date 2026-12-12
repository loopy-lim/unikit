export const topics = [
  ['README', '시작하기'],
  ['cli', 'CLI 사용법'],
  ['platforms', '플랫폼별 실행'],
  ['shared', '공유 화면과 코어'],
  ['architecture', '아키텍처'],
  ['service', '요청 접수 서비스 실습'],
  ['api', '컴포넌트 API'],
  ['agents', 'MCP 사용법'],
  ['updates', 'OTA 운영'],
  ['troubleshooting', '문제 해결'],
  ['compatibility', '검증 기록'],
  ['native', '독립 네이티브 코어'],
  ['registry', 'UI 레지스트리'],
  ['ota', 'OTA 상세 설정'],
  ['decisions', '설계 결정'],
  ['upstreams', '패키지 조사'],
].map(([id, title]) => ({ id, title, href: id === 'README' ? '/docs' : `/docs?topic=${id}` }));

export const searchKey = (text: string) => text.toLowerCase().replace(/[\s-]/g, '');

export function componentIndex(source: string) {
  const [intro, ...sections] = source.split(/\n(?=## )/);
  const entries = sections.map((section) => {
    const name = section.slice(3, section.indexOf('\n'));
    return { name, section, id: name.toLowerCase().replaceAll(' ', '-'), search: searchKey(section) };
  });
  return { intro, entries };
}
