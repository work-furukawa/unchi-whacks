// うんち・穴・ハンマーの絵。すべて SVG 文字列で返す。
globalThis.UT = globalThis.UT || {};

UT.art = (() => {
  const INK = '#4a2410';
  const line = `stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;

  const BODY =
    'M92 40C112 42 128 54 121 70C140 72 146 88 136 100C164 100 170 150 136 150H64C30 150 36 100 64 100C54 88 60 72 79 71C94 69 100 56 92 40Z';

  const sparkle = (x, y, r, i) =>
    `<path class="sparkle" style="animation-delay:${i * -0.25}s" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

  // 顔や体の上に重ねる衣装。色（特殊かどうか）には影響しない
  const costumes = {
    classic: '',
    beggar: `<path d="M104 78L122 81L119 98L101 95Z" fill="#7d93a8" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M98 85L106 86.5M117 89L125 90.5M109 93L107.5 100" stroke="#fff3d6" stroke-width="3" stroke-linecap="round"/>
      <path d="M70 106L88 101M112 101L130 106" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M70 60C68 34 74 22 86 26L94 18L104 27C122 20 130 36 128 60Z" fill="#8a8f5c" ${line}/>
      <path d="M70 52Q100 62 128 52L128 62H70Z" fill="#5b5f3a"/>
      <path d="M46 60Q60 54 70 60Q100 70 128 60Q142 53 154 62L147 68L139 67L130 74Q98 82 66 73L58 70L52 72Z" fill="#8a8f5c" ${line}/>
      <path d="M80 34L95 32L97 47L82 49Z" fill="#d98b5f" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <ellipse cx="153" cy="124" rx="7" ry="8" fill="#ffd43b" stroke="${INK}" stroke-width="4"/>
      <path d="M137 126L140 152Q153 157 166 152L169 126Z" fill="#b9c4cc" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M139 137Q153 142 167 137" fill="none" stroke="#e0645c" stroke-width="7"/>`,
    clown: `<g stroke="${INK}" stroke-width="5"><circle cx="44" cy="92" r="13" fill="#ff5d73"/><circle cx="58" cy="78" r="13" fill="#ff5d73"/><circle cx="40" cy="110" r="11" fill="#ff5d73"/>
        <circle cx="156" cy="92" r="13" fill="#3fa9f5"/><circle cx="142" cy="78" r="13" fill="#3fa9f5"/><circle cx="160" cy="110" r="11" fill="#3fa9f5"/></g>
      <path d="M82 100L87 109H77ZM118 100L123 109H113Z" fill="#3fa9f5" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="100" cy="122" r="8.5" fill="#ff2e4d" stroke="${INK}" stroke-width="4"/><circle cx="97" cy="119" r="2.5" fill="#fff"/>
      <path d="M100 12L73 66Q100 77 127 66Z" fill="#ffd43b" ${line}/>
      <path d="M90 32L112 36L116 45L84 44ZM78 57Q100 66 122 57L126 65Q100 76 74 65Z" fill="#a86bff"/><path d="M100 12L73 66Q100 77 127 66Z" fill="none" ${line}/>
      <circle cx="100" cy="13" r="9" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <path d="M46 148Q52 139 60 146Q67 138 75 146Q83 139 91 147Q100 140 109 147Q117 139 125 146Q133 138 140 146Q148 139 154 148Q148 160 100 160Q52 160 46 148Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
    king: `<path d="M155 150L166 86" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M155 150L166 86" stroke="#ffd43b" stroke-width="5" stroke-linecap="round"/><circle cx="167" cy="80" r="11" fill="#e8436b" stroke="${INK}" stroke-width="5"/>
      <path d="M70 48Q100 20 130 48V62H70Z" fill="#c4284a"/>
      <path d="M68 68L58 26L81 45L100 14L119 45L142 26L132 68Q100 79 68 68Z" fill="#ffc91f" ${line}/>
      <g stroke="${INK}" stroke-width="4"><circle cx="58" cy="25" r="6" fill="#fff"/><circle cx="100" cy="13" r="7" fill="#fff"/><circle cx="142" cy="25" r="6" fill="#fff"/><path d="M100 46L109 56L100 66L91 56Z" fill="#e8436b" stroke-linejoin="round"/><circle cx="77" cy="58" r="4.5" fill="#3fa9f5" stroke-width="3"/><circle cx="123" cy="58" r="4.5" fill="#3fa9f5" stroke-width="3"/></g>
      <path d="M100 129C92 121 82 127 78 133C74 137 69 135 68 131C68 142 90 145 100 133C110 145 132 142 132 131C131 135 126 137 122 133C118 127 108 121 100 129Z" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`,
  };

  // 底が y=150、幅は約 116
  function poop(kind, costume = 'classic') {
    const special = kind !== 'normal';
    return `<path d="${BODY}" fill="url(#skin-${kind})" ${line}/>
      <path d="M66 101C86 110 112 109 128 103M81 72C92 78 106 77 116 73" fill="none" ${line} stroke-width="4" opacity=".55"/>
      <path d="M52 116Q46 124 48 134M72 82Q68 88 71 93" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>
      <g class="face-ok"><circle cx="82" cy="119" r="9" fill="#fff"/><circle cx="118" cy="119" r="9" fill="#fff"/>
        <circle cx="84" cy="120" r="5.5" fill="${INK}"/><circle cx="116" cy="120" r="5.5" fill="${INK}"/>
        <path d="M91 130Q100 143 109 130Z" fill="#e8436b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>
      <g class="face-hit" fill="none" ${line} stroke-width="5"><path d="M75 113L88 125M88 113L75 125M112 113L125 125M125 113L112 125"/><ellipse cx="100" cy="135" rx="7" ry="5" fill="#e8436b"/></g>
      <ellipse cx="66" cy="131" rx="7" ry="4.5" fill="#ff7d94" opacity=".75"/><ellipse cx="134" cy="131" rx="7" ry="4.5" fill="#ff7d94" opacity=".75"/>
      ${costumes[costume]}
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

  const icon = (kind, costume) => `<svg viewBox="22 0 156 162" aria-hidden="true">${poop(kind, costume)}</svg>`;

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
