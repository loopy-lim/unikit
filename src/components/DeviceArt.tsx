export function DeviceArt({ hue }: { hue: number }) {
  const landscape = { filter: `hue-rotate(${hue}deg)` };
  return (
    <svg aria-hidden viewBox="0 0 700 530" fill="none">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#4675ff"/><stop offset=".57" stopColor="#ccedff"/><stop offset=".75" stopColor="#fff"/>
        </linearGradient>
        <linearGradient id="lake" x2="0" y2="1">
          <stop stopColor="#adcfff"/><stop offset="1" stopColor="#4476fc"/>
        </linearGradient>
        <pattern id="dots" width="3" height="3" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".68" fill="#152759"/>
        </pattern>
        <pattern id="shade" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <path stroke="#15192b" strokeWidth="1.6" d="M0 0v4"/>
        </pattern>
        <path id="fir" fill="#101c59" d="M0 0l-4 12 2-1-5 10 4-1-6 12 5-2-8 14h10v6h4v-6h10L4 30l5 2-6-12 4 1-5-10 2 1z"/>
        <g id="forest">
          <use href="#fir" transform="translate(0 18) scale(.8)"/><use href="#fir" x="10" y="6"/>
          <use href="#fir" transform="translate(22 10) scale(1.1)"/><use href="#fir" transform="translate(33 24) scale(.7)"/>
          <use href="#fir" transform="translate(39 19) scale(.8)"/><use href="#fir" transform="translate(48 32) scale(.56)"/>
        </g>
        <clipPath id="screen"><path d="M0 0h320v180H0z"/></clipPath>
        <g id="view" clipPath="url(#screen)">
          <path fill="url(#sky)" d="M0 0h320v180H0z"/>
          <path fill="url(#dots)" opacity=".27" d="M0 0h320v180H0z"/>
          <circle cx="193" cy="69" r="29" fill="white"/>
          <path fill="white" d="M0 45h24a10 10 0 0 1 14-5c3-13 23-15 28 0q12-3 17 5h10v2H0zm227-13h12q2-6 10-5 7-17 20-3 9-2 13 8h38v2h-93zM66 55h44v1H66zm153-16h23v1h-23z"/>
          <path fill="#91baff" d="M0 81l34-22 37 18 25-9 14 5 13-1 30 19 14-5 17 9 15-7 8 3 9-2 35-23 47 2 22-16v77H0z"/>
          <path fill="#4f83ff" d="M0 61l43 16 16-1 36 21 27-10 18 6 22 12 17-5 25 2 32-17 17 2 18-9 49-24v76H0z"/>
          <path fill="#2854e9" d="M0 69l29 10 13 10 17 1 32 14 25 1 30 11 45-4 22-4 41-18 20-1 46-32v76H0z"/>
          <path fill="#172fa2" d="M0 83l36 8 26 14 43 7 24 6 49 3 65-13 44-15 33-21v57H0z"/>
          <path fill="url(#dots)" opacity=".43" d="M0 69l29 10 13 10 17 1 32 14 25 1 30 11 45-4 22-4 41-18 20-1 46-32v76H0z"/>
          <path fill="url(#lake)" d="M0 120h320v60H0z"/>
          <path fill="white" d="M118 122h108l-43 2 19 1-61 1 34-3zm-13 13h59l-21 2zm40-5h67l-34 2zm40 6h52l-20 2zm-45 6h41l-6 1zm18 5h49l-22 2zm12 7h40l-30 2z"/>
          <path fill="#101c59" d="M0 106l44 15 43 12 24 3-49 3 36 7 37 12 33 4 25-2 37-18 29-7-38-3 56-13 43-31v92H0z"/>
          <use href="#forest" transform="translate(1 60) scale(1.4)"/><use href="#forest" transform="translate(42 102) scale(.9)"/>
          <use href="#forest" transform="translate(98 130) scale(.5)"/><use href="#forest" transform="translate(314 51) scale(-1.5 1.5)"/>
          <use href="#forest" transform="translate(271 91) scale(-.95 .95)"/><use href="#forest" transform="translate(266 106) scale(-1 1)"/>
          <path stroke="white" strokeWidth="1.7" strokeLinecap="round" d="M109 31q6-1 9 4 2-5 8-6m-1 17q3 0 6 3 1-4 6-5m4-22q4 0 6 3 1-4 6-5"/>
        </g>
        <clipPath id="phone"><rect x="7" y="7" width="109" height="214" rx="15"/></clipPath>
        <path id="star" d="M0-15C2-4 4-2 13 0 4 2 2 4 0 15-2 4-4 2-13 0-4-2-2-4 0-15Z"/>
      </defs>
      <g className="signal-wire" stroke="#365aff" strokeWidth="2" strokeLinecap="round" strokeDasharray="5 7">
        <path d="M152 84 54 125q-32 13-4 25l103 45m85-132 98 31M120 315l-81 34q-20 10 2 20l230 91q29 12 53 2l272-112m-50-93 99 40q23 10 0 21l-67 29"/>
      </g>
      <g fill="#365aff"><circle cx="96" cy="107" r="5"/><circle cx="188" cy="427" r="5"/><circle cx="626" cy="289" r="5"/>
        <use href="#star" x="65" y="220"/><use href="#star" x="659" y="183"/><use href="#star" transform="translate(639 203) scale(.48)"/><use href="#star" x="404" y="462"/>
      </g>
      <g stroke="#13182c" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        <path fill="url(#dots)" stroke="none" d="m334 366 122-43 113 27-149 52z"/>
        <path fill="#e0e7ff" d="m356 353 111-34 76 23v8l-113 35-74-24z"/>
        <path fill="white" d="m356 353 111-34 76 23-113 35z"/>
        <path fill="#c3cffb" d="m420 283 61-14q-3 61 26 69l-66 21q-24-6-21-76Z"/>
        <path fill="url(#shade)" d="m420 283 61-14q-3 61 26 69l-66 21q-24-6-21-76Z"/>
        <path fill="white" d="M405 279q-1 68 36 80l-13-2q-27-6-34-72z"/>
        <g transform="translate(293 119) skewY(-17)">
          <rect x="-10" y="-7" width="342" height="232" rx="14" fill="#afc0fc"/>
          <rect x="-10" y="-7" width="342" height="232" rx="14" fill="url(#shade)"/>
          <rect width="342" height="232" rx="13" fill="white"/>
          <rect x="10" y="11" width="322" height="182" rx="1" fill="#13182c"/>
          <use className="landscape" style={landscape} href="#view" x="11" y="12" stroke="none"/>
          <circle cx="171" cy="212" r="4" fill="#13182c"/>
          <path d="M310 211h12" strokeWidth="2"/>
        </g>
        <g className="code-key" transform="translate(133 79) skewY(15)" strokeWidth="2.6">
          <path fill="#142ab3" d="M0-7q0-6 8-11l14-9q3-2 10-2h64q11 0 11 11v47q0 9-6 13L83 55 43 43Z"/>
          <path fill="#a4c0ff" d="M3-13 22-27q3-2 10-2h64q6 0 8 3L86-11Z"/>
          <rect y="-14" width="89" height="70" rx="10" fill="#3455ff"/>
          <path stroke="white" strokeWidth="5.5" d="m27 11-12 10 12 10m34-20 12 10-12 10M50 4 38 38"/>
        </g>
        <path stroke="none" fill="url(#dots)" d="m51 346 289 99 99-44-234-86z"/>
        <g transform="translate(97 143) skewY(16)">
          <rect x="-10" y="9" width="296" height="203" rx="12" fill="#afc0fc"/>
          <rect x="-10" y="9" width="296" height="203" rx="12" fill="url(#shade)"/>
          <rect width="296" height="203" rx="12" fill="#fff"/>
          <path d="M0 33h296"/>
          <circle cx="16" cy="17" r="3.5" fill="#3558ff"/><circle cx="29" cy="17" r="3.5"/><circle cx="42" cy="17" r="3.5"/>
          <rect x="77" y="10" width="154" height="14" rx="7" fill="#edf1ff" strokeWidth="1.6"/>
          <path d="M271 13h11m-11 5h11m-11 5h11" strokeWidth="1.8"/>
          <use className="landscape" style={landscape} href="#view" transform="translate(10 43) scale(.8625 .83)" stroke="none"/>
          <rect x="10" y="43" width="276" height="150" strokeWidth="2"/>
        </g>
        <path fill="url(#dots)" stroke="none" d="m381 461 135-39 86 42-137 40z"/>
        <g transform="translate(457 282) skewY(-17)">
          <rect x="-11" y="-8" width="123" height="228" rx="21" fill="#a7bbff"/>
          <rect x="-11" y="-8" width="123" height="228" rx="21" fill="url(#shade)"/>
          <path d="M-13 46v20m0 10v14" strokeWidth="4"/>
          <rect width="123" height="228" rx="21" fill="white"/>
          <g className="landscape" style={landscape} clipPath="url(#phone)" stroke="none">
            <use href="#view" transform="translate(-128 6) scale(1.08 1.2)"/>
            <use href="#forest" transform="translate(115 136) scale(-1.12 1.12)"/>
            <use href="#forest" transform="translate(5 133) scale(1.2)"/>
          </g>
          <rect x="7" y="7" width="109" height="214" rx="15" strokeWidth="2"/>
          <rect x="44" y="14" width="35" height="7" rx="4" fill="#13182c"/>
          <path d="M43 212h37" stroke="white" strokeWidth="3"/>
        </g>
        <g className="art-cursor" transform="translate(338 338) rotate(-12)">
          <path d="M0 0 46 33 28 35l11 22-11 5-11-23L4 52Z" fill="#141a30" transform="translate(-3 4)"/>
          <path d="M0 0 46 33 28 35l11 22-11 5-11-23L4 52Z" fill="white"/>
        </g>
        <path stroke="#3055ff" strokeWidth="3.5" d="m306 326-12-5m26-8-6-13m19 13 5-11"/>
      </g>
    </svg>
  );
}
