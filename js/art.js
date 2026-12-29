// うんち・穴・ハンマーの絵。すべて SVG 文字列で返す。
globalThis.UT = globalThis.UT || {};

UT.art = (() => {
  const INK = '#4a2410';
  const line = `stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;

  const BODY =
    'M92 40C112 42 128 54 121 70C140 72 146 88 136 100C164 100 170 150 136 150H64C30 150 36 100 64 100C54 88 60 72 79 71C94 69 100 56 92 40Z';

  const sparkle = (x, y, r, i) =>
    `<path class="sparkle" style="animation-delay:${i * -0.25}s" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

  // 底が y=150、幅は約 116
  function poop(kind) {
    const special = kind !== 'normal';
    return `<path d="${BODY}" fill="url(#skin-${kind})" ${line}/>
      <path d="M66 101C86 110 112 109 128 103M81 72C92 78 106 77 116 73" fill="none" ${line} stroke-width="4" opacity=".55"/>
      <path d="M52 116Q46 124 48 134M72 82Q68 88 71 93" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>
      <g class="face-ok"><circle cx="82" cy="119" r="9" fill="#fff"/><circle cx="118" cy="119" r="9" fill="#fff"/>
        <circle cx="84" cy="120" r="5.5" fill="${INK}"/><circle cx="116" cy="120" r="5.5" fill="${INK}"/>
        <path d="M91 130Q100 143 109 130Z" fill="#e8436b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>
      <g class="face-hit" fill="none" ${line} stroke-width="5"><path d="M75 113L88 125M88 113L75 125M112 113L125 125M125 113L112 125"/><ellipse cx="100" cy="135" rx="7" ry="5" fill="#e8436b"/></g>
      <ellipse cx="66" cy="131" rx="7" ry="4.5" fill="#ff7d94" opacity=".75"/><ellipse cx="134" cy="131" rx="7" ry="4.5" fill="#ff7d94" opacity=".75"/>
      ${special ? sparkle(48, 74, 13, 0) + sparkle(152, 62, 16, 1) + sparkle(158, 112, 10, 2) : ''}`;
  }

  // scene: うんちの後ろに描くもの / rim: うんちが見える範囲の下端 / place: うんちの位置
  const holes = {
    ground: {
      scene: `<ellipse cx="100" cy="162" rx="94" ry="35" fill="#a8683a" ${line}/>
        <ellipse cx="100" cy="158" rx="78" ry="25" fill="#43220f"/>
        <path d="M22 158A78 25 0 0 1 178 158A78 19 0 0 0 22 158Z" fill="#2a1408"/>
        <path d="M14 176l-6-14M22 182l2-17M176 184l3-16M185 178l9-13" fill="none" stroke="#2f7d32" stroke-width="7" stroke-linecap="round"/>
        <circle cx="52" cy="188" r="4" fill="#d79a63"/><circle cx="128" cy="191" r="5" fill="#d79a63"/>`,
      rim: 'M-20 -60H220V158H178A78 25 0 0 1 22 158H-20Z',
      place: 'translate(0 18)',
    },
    cardboard: {
      scene: `<path d="M10 160L26 140L44 142L58 128L84 132L104 124L128 131L148 127L160 141L178 142L190 160L176 172L168 184L142 182L124 193L98 186L70 192L54 182L32 183L26 171Z" fill="#f3d5a4" ${line}/>
        <path d="M22 158L34 147L50 147L62 137L86 140L104 133L126 139L146 136L156 147L170 149L178 158L166 168L160 176L138 175L122 184L98 178L72 184L58 175L40 176L34 168Z" fill="#54321a"/>
        <path d="M54 182L70 192L64 207L46 199Z" fill="#dba765" ${line} stroke-width="4"/>`,
      rim: 'M-20 -60H220V158H178L166 168L160 176L138 175L122 184L98 178L72 184L58 175L40 176L34 168L22 158H-20Z',
      place: 'translate(0 19)',
    },
    toilet: {
      scene: `<rect x="42" y="18" width="116" height="66" rx="12" fill="#e9f3f7" ${line}/><rect x="35" y="8" width="130" height="20" rx="9" fill="#fff" ${line}/>
        <path d="M54 44h15" ${line}/>
        <path d="M44 122C34 60 66 48 100 48C134 48 166 60 156 122Z" fill="#cfe3ea" ${line}/>
        <path d="M34 134C36 164 60 172 66 180L60 197H140L134 180C140 172 164 164 166 134Z" fill="#fff" ${line}/>
        <path d="M128 158C122 166 119 172 120 184" fill="none" stroke="#c3d9e2" stroke-width="8" stroke-linecap="round"/>
        <ellipse cx="100" cy="132" rx="72" ry="26" fill="#fff" ${line}/>
        <ellipse cx="100" cy="131" rx="55" ry="17" fill="#357a94" stroke="${INK}" stroke-width="4"/>`,
      rim: 'M-20 -60H220V131H155A55 17 0 0 1 45 131H-20Z',
      place: 'translate(14 11) scale(.86)',
    },
    garbage: {
      scene: `<path d="M28 98L38 30H162L172 98Z" fill="#23805f" ${line}/><path d="M54 84L60 46M100 84V46M146 84L140 46" stroke="#17614a" stroke-width="7" stroke-linecap="round"/>
        <path d="M20 128L32 96H168L180 128Z" fill="#12332b" ${line}/>
        <path d="M22 128H178L166 186H34Z" fill="#35ab7d" ${line}/>
        <path d="M58 146L62 172M142 146L138 172" stroke="#23805f" stroke-width="7" stroke-linecap="round"/>
        <rect x="80" y="144" width="40" height="28" rx="4" fill="#ffd43b" stroke="${INK}" stroke-width="4"/><path d="M89 151L111 165M111 151L89 165" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        <rect x="12" y="120" width="176" height="15" rx="7" fill="#46c795" ${line}/>
        <circle cx="50" cy="191" r="8" fill="#8d99a6" stroke="${INK}" stroke-width="5"/><circle cx="150" cy="191" r="8" fill="#8d99a6" stroke="${INK}" stroke-width="5"/>`,
      rim: 'M-20 -60H220V117H-20Z',
      place: 'translate(5 -20) scale(.95)',
    },
  };

  const hole = (background, inner = '') => {
    const h = holes[background];
    return `<svg viewBox="0 0 200 210" aria-hidden="true">${h.scene}
      <g clip-path="url(#rim-${background})"><g transform="${h.place}"><g class="rise"><g class="poop">${inner}</g></g></g></g></svg>`;
  };

  const icon = (kind) => `<svg viewBox="28 28 146 130" aria-hidden="true">${poop(kind)}</svg>`;

  const stops = (list) => list.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
  const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="skin-normal" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#c07a3e'], [1, '#8d4f22']])}</linearGradient>
    <linearGradient id="skin-gold" x1="0" y1="0" x2="1" y2="1">${stops([[0, '#fff3a6'], [0.35, '#ffd21f'], [0.55, '#fff0a0'], [0.7, '#ffc400'], [1, '#e08a00']])}</linearGradient>
    <linearGradient id="skin-silver" x1="0" y1="0" x2="1" y2="1">${stops([[0, '#f4f8fb'], [0.35, '#aab8c5'], [0.52, '#f7fafc'], [0.7, '#9aa9b8'], [1, '#6f8092']])}</linearGradient>
    <linearGradient id="skin-rainbow" x1="0" y1="0" x2="0.25" y2="1">${stops([[0, '#ff5a6e'], [0.22, '#ff9f3f'], [0.4, '#ffe14a'], [0.58, '#5fd66a'], [0.78, '#4ab3ff'], [1, '#a86bff']])}</linearGradient>
    <linearGradient id="skin-white" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#ffffff'], [0.7, '#ffffff'], [1, '#e6ecf5']])}</linearGradient>
    ${Object.entries(holes).map(([k, h]) => `<clipPath id="rim-${k}"><path d="${h.rim}"/></clipPath>`).join('')}
  </defs></svg>`;

  // 打面の中心が (30, 80)
  const hammer = `<svg viewBox="0 0 140 140" aria-hidden="true"><path d="M62 62L126 126" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M62 62L126 126" stroke="#ffd43b" stroke-width="9" stroke-linecap="round"/>
    <g transform="rotate(-45 54 54)" ${line}><rect x="26" y="30" width="56" height="48" fill="#ff5d73"/><rect x="10" y="24" width="18" height="60" rx="8" fill="#ffd43b"/><rect x="80" y="24" width="18" height="60" rx="8" fill="#ffd43b"/><path d="M42 32V76M54 32V76M66 32V76" stroke-width="4"/></g></svg>`;

  return { poop, hole, icon, defs, hammer };
})();
