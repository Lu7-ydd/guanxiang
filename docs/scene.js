// 八卦之象：每个卦象各有"在上"与"在下"两种画法，两两相配成六十四景。
// 键为三爻自下而上，1 阳 0 阴。
const GUA8 = {
  '111': { n: '乾', x: '天', c: ['#234e7d', '#7badcd'], g: ['#dcebf1', '#6f9fc4'] },
  '000': { n: '坤', x: '地', c: ['#8a5a2b', '#e9c98c'], g: ['#c9924e', '#7a4a22'] },
  '100': { n: '震', x: '雷', c: ['#2c2550', '#8272a8'], g: ['#5a4a86', '#241d42'] },
  '011': { n: '巽', x: '风', c: ['#1f6d5e', '#7dbd9f'], g: ['#5fae8f', '#1d5a4b'] },
  '010': { n: '坎', x: '水', c: ['#16304f', '#7fa3bf'], g: ['#3d739c', '#11294a'] },
  '101': { n: '离', x: '火', c: ['#b52a1c', '#f9b25c'], g: ['#e2552f', '#7d1a17'] },
  '001': { n: '艮', x: '山', c: ['#35615c', '#cfdccb'], g: ['#3f7565', '#17352f'] },
  '110': { n: '兑', x: '泽', c: ['#23787c', '#cde9dd'], g: ['#8fd0c6', '#2b7f86'] }
};
const range = n => [...Array(n).keys()];
const cloud = (x, y, s, f, o = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" fill="${f}" opacity="${o}" d="M-70 0C-82-2-82-18-66-19-64-36-42-42-32-30-24-52 10-54 18-32 32-42 50-32 48-18 66-20 74-2 60 0Z"/>`;
const bolt = (x, y, s, f = '#ffd95a') =>
  `<path transform="translate(${x} ${y}) scale(${s})" fill="${f}" d="M12 0-22 62-2 58-30 112 0 100-16 160 38 82 14 88 40 40 18 46 34 0Z"/>`;

const UP = {
  '111': () => `<circle cx="284" cy="128" r="58" fill="#f6f1dc"/>
    <g fill="#fff">${[[250, 172, 190, 9, .8], [190, 196, 150, 7, .55], [30, 214, 210, 10, .5], [300, 222, 130, 6, .6]].map(([x, y, w, h, o]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" opacity="${o}"/>`).join('')}</g>
    <g fill="none" stroke="#17324f" stroke-width="2.4" stroke-linecap="round">${[[172, 118, 1], [196, 100, .8], [150, 142, .7], [214, 128, .6]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-12-5Q-5-7 0 0 5-7 12-5"/>`).join('')}</g>`,
  '000': () => `<circle cx="300" cy="74" r="26" fill="#fff0c9"/>
    ${[['#d3a35d', 122], ['#b97f3f', 164], ['#9a6330', 208]].map(([f, y], i) => `<path fill="${f}" d="M0 ${y + 24}C80 ${y - 22 + i * 14} 150 ${y + 30} 230 ${y}S360 ${y - 26 + i * 8} 400 ${y + 6}V300H0Z"/>
    <path fill="none" stroke="#fbe2ad" stroke-opacity=".5" stroke-width="1.6" d="M0 ${y + 36}C80 ${y - 10 + i * 14} 150 ${y + 42} 230 ${y + 12}S360 ${y - 14 + i * 8} 400 ${y + 18}"/>`).join('')}`,
  '100': () => `${bolt(270, 104, 1.02)}${bolt(182, 116, .5, '#ffe9a0')}
    ${cloud(130, 112, 1.5, '#4a3f74')}${cloud(300, 128, 1.9, '#5f5290')}${cloud(212, 92, 1.3, '#3b3163')}`,
  '011': () => `<g fill="none" stroke="#f4fbf0" stroke-linecap="round">
    <path stroke-width="5" d="M-10 170C90 128 170 186 262 142 330 108 336 58 296 56 266 56 264 92 290 94"/>
    <path stroke-width="3.4" opacity=".8" d="M-10 204C100 164 190 220 300 176 372 146 390 106 362 98 340 94 334 118 350 124"/>
    <path stroke-width="2.4" opacity=".65" d="M130 112C180 126 210 118 236 96M60 232C160 200 260 240 410 196"/></g>
    <g fill="#e8f3b8">${[[180, 108, 20], [318, 152, -30], [246, 188, 40], [352, 66, -10]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M-11 0Q0-9 11 0 0 9-11 0"/>`).join('')}</g>`,
  '010': () => `<g stroke="#d6e6ef" stroke-width="2" stroke-linecap="round" opacity=".75">${range(34).map(i => { const x = (i * 67) % 420, y = 122 + (i * 41) % 118; return `<path d="M${x} ${y}l-9 26"/>`; }).join('')}</g>
    ${cloud(300, 118, 1.7, '#5d84a6')}${cloud(170, 126, 1.3, '#456e92')}${cloud(372, 140, 1.1, '#89aac3')}`,
  '101': () => `<g fill="none" stroke="#ffdf95" stroke-width="3" stroke-linecap="round" opacity=".7">${range(24).map(i => { const a = i * Math.PI / 12, r = i % 2 ? 128 : 142; return `<path d="M${(262 + 108 * Math.cos(a)).toFixed(1)} ${(152 + 108 * Math.sin(a)).toFixed(1)}L${(262 + r * Math.cos(a)).toFixed(1)} ${(152 + r * Math.sin(a)).toFixed(1)}"/>`; }).join('')}</g>
    <circle cx="262" cy="152" r="92" fill="#f58a3c"/><circle cx="262" cy="152" r="72" fill="#fbb04f"/><circle cx="262" cy="152" r="50" fill="#fff0bd"/>`,
  '001': () => `<path fill="#8fb1a2" d="M0 210C50 160 80 150 112 176 140 120 160 104 186 148 220 176 250 190 400 170V300H0Z"/>
    <path fill="#5f9484" d="M110 280C170 200 210 150 238 96 252 70 268 66 282 92 306 140 350 190 420 226V300Z"/>
    <path fill="#3b6c60" d="M268 74C274 74 278 84 282 92 306 140 350 190 420 226V300H290C310 230 262 190 272 140 276 118 262 96 268 74Z"/>
    <path fill="#7fae9b" d="M-10 262C40 232 70 190 96 176 120 200 170 240 220 270V300H-10Z"/>
    <path fill="#f3f6ec" opacity=".42" d="M0 238C70 222 120 246 200 236S330 222 400 240V256H0Z"/>`,
  '110': () => `<circle cx="296" cy="84" r="30" fill="#fffbe6"/>
    <path fill="#5aa59f" d="M0 176C60 140 110 138 160 168 230 150 320 130 400 160V270H0Z"/>
    <path fill="#e7f6ee" d="M112 262C150 196 330 176 410 216V262Z"/>
    <g stroke="#3f9296" stroke-width="2.6" stroke-linecap="round" opacity=".65"><path d="M250 212h92M268 224h58M284 236h26M180 238h60"/></g>`
};

const reeds = (x, y, c) => `<g fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round">${[[-16, -70, -26], [-6, -96, -4], [4, -80, 16], [12, -58, 32]].map(([a, h, b]) => `<path d="M${x + a} ${y}Q${x + a} ${y + h * .6} ${x + b} ${y + h}"/>`).join('')}</g><g fill="${c}"><ellipse cx="${x - 4}" cy="${y - 98}" rx="4.5" ry="13"/><ellipse cx="${x + 16}" cy="${y - 82}" rx="4" ry="11" transform="rotate(10 ${x + 16} ${y - 82})"/></g>`;
const wave = (y, a, f, s) => { const d = `M-80 ${y}${range(7).map(() => `c18 ${a} 62 ${a} 80 0`).join('')}`; return `<path fill="${f}" d="${d}V480H-80Z"/><g fill="none" stroke="${s}" stroke-linecap="round"><path stroke-width="3" d="${d}"/><path transform="translate(0 11)" stroke-width="1.6" opacity=".6" d="${d}"/></g>`; };

// 在下之象：地平线约 y=250
const LOW = {
  '111': f => `<path fill="${f}" d="M0 268C40 236 74 244 92 258 112 226 164 226 184 254 210 232 252 236 268 260 296 236 344 236 362 262 380 252 392 254 400 258V460H0Z"/>
    <path fill="#fff" opacity=".85" d="M0 326C28 296 70 300 84 318 108 286 160 288 176 318 206 300 236 306 250 324 280 296 330 296 344 324 364 312 390 314 400 320V400H0Z"/>
    <path fill="#a8cbe0" d="M0 384C40 352 80 358 100 376 130 350 180 352 200 380 236 360 270 364 286 382 320 356 372 358 400 380V460H0Z"/>`,
  '000': f => `<path fill="${f}" d="M0 262C90 236 170 270 250 252S360 240 400 252V460H0Z"/>
    ${[290, 326, 366, 410].map((y, i) => `<path fill="${['#e2b569', '#b97a3b', '#d79b52', '#8f5a2b'][i]}" d="M0 ${y + (i % 2 ? 18 : -4)}C110 ${y - 22} 210 ${y + 28} 400 ${y - (i % 2 ? 16 : -10)}V460H0Z"/>`).join('')}
    <g><path d="M318 306v-34" stroke="#4c2f17" stroke-width="5"/><ellipse cx="318" cy="258" rx="25" ry="21" fill="#4f6b34"/><path d="M318 237a25 21 0 0 1 0 42Z" fill="#3a5227"/></g>`,
  '100': f => `<path fill="${f}" d="M0 270C80 240 130 282 200 256S330 238 400 266V460H0Z"/>
    <g fill="none" stroke="#a894d6" stroke-width="2.5">${[46, 78, 112, 148, 186].map((r, i) => `<circle cx="214" cy="430" r="${r}" opacity="${.75 - i * .13}"/>`).join('')}</g>
    ${bolt(208, 286, 1.12)}<path fill="#1b1533" d="M0 418C90 396 150 440 220 426S340 402 400 422V460H0Z"/>`,
  '011': f => `<path fill="${f}" d="M0 276C100 236 240 246 400 270V460H0Z"/><path fill="#2f7d66" d="M0 350C120 312 260 336 400 316V460H0Z"/>
    ${[[92, 350, .95], [306, 336, .8], [206, 404, 1.25]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0C-6-34 2-58 24-78M0-34C10-46 24-50 38-50" fill="none" stroke="#123a30" stroke-width="5" stroke-linecap="round"/><g fill="#174d3f"><ellipse cx="22" cy="-86" rx="30" ry="15"/><ellipse cx="50" cy="-98" rx="30" ry="13"/><ellipse cx="56" cy="-80" rx="34" ry="11"/><ellipse cx="50" cy="-52" rx="22" ry="9"/></g><g fill="#5fae8f"><ellipse cx="26" cy="-93" rx="18" ry="6"/><ellipse cx="54" cy="-104" rx="17" ry="4.5"/><ellipse cx="54" cy="-56" rx="12" ry="3"/></g></g>`).join('')}
    <g fill="none" stroke="#e9f7e4" stroke-width="2.6" stroke-linecap="round" opacity=".8"><path d="M-6 306C80 286 130 316 200 300M240 410C300 392 350 410 410 396M-6 424C50 410 90 428 150 418"/></g>`,
  '010': f => `<path fill="${f}" d="M0 256H400V460H0Z"/>${wave(282, 20, '#5b93b8', '#dcecf3')}${wave(326, 24, '#2f648f', '#a9cadd')}<g transform="translate(-40 0)">${wave(374, 28, '#1e4b76', '#8fb8d1')}</g>${wave(426, 28, '#12305a', '#6f9fc0')}`,
  '101': f => `<path fill="${f}" d="M0 262C90 246 300 246 400 262V460H0Z"/>
    <path fill="#8e1f18" d="M0 380C60 340 330 336 400 372V460H0Z"/>
    <path fill="#e8482a" d="M96 466C60 396 100 366 112 322 134 342 136 352 140 366 160 330 158 290 196 262 194 300 226 314 232 350 244 338 246 326 246 312 290 348 312 398 282 466Z"/>
    <path fill="#fb9a3c" d="M130 466C112 410 142 388 150 362 164 376 166 384 168 392 186 366 184 340 204 320 206 350 232 368 234 398 242 390 244 384 246 376 266 404 266 430 250 466Z"/>
    <path fill="#ffe59a" d="M164 466C152 424 182 410 194 376 206 404 230 420 216 466Z"/>`,
  '001': f => `<path fill="${f}" d="M0 288C46 282 84 262 118 236 150 270 190 300 236 262 268 240 290 226 314 250 344 276 372 284 400 288V460H0Z"/>
    <path fill="#5c9580" d="M0 288C46 282 84 262 118 236 108 290 60 330 40 390L0 420Z"/>
    <path fill="#214a41" d="M60 460C130 400 170 372 206 318 244 366 310 420 400 440V460Z"/><path fill="#33695b" d="M60 460C130 400 170 372 206 318 208 370 160 400 170 460Z"/>
    <path fill="#eef4ea" opacity=".6" d="M0 372C60 356 110 382 170 370L150 390C100 392 50 384 0 392Z"/>
    <g fill="#10302a">${[[330, 424, 1], [352, 432, .8], [308, 430, .7]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-46 12-22H6L16 0H-16L-6-22H-12Z"/>`).join('')}</g>`,
  '110': f => `<path fill="${f}" d="M0 256H400V460H0Z"/><path fill="#2b6f70" d="M0 256C70 240 120 246 190 256ZM280 256C320 242 370 240 400 246V256Z"/>
    <g stroke="#f1fbf4" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M226 280h110M246 296h70M262 312h38M40 300h70M150 340h90M60 372h54M250 380h96"/></g>
    <g>${[[270, 416, 1], [170, 432, .75], [336, 440, .6]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" fill="#1f6660" d="M-46 0C-40-16 40-16 46 0 40 14-40 14-46 0Z"/>`).join('')}
    <path fill="#f3a6a0" d="M270 404C250 396 246 380 250 370 258 374 262 378 264 384 264 372 268 362 272 358 278 364 280 374 280 384 284 378 288 374 294 372 298 384 290 398 270 404Z"/></g>${reeds(62, 462, '#174f50')}`
};

let sid = 0;
// bits：六爻自下而上的 '0/1' 串；part 可只画上半或下半
function scene(bits, part) {
  const l = bits.slice(0, 3), u = bits.slice(3), a = 's' + (++sid), g = (k, [p, q]) =>
    `<linearGradient id="${a + k}" x2="0" y2="1"><stop stop-color="${p}"/><stop offset="1" stop-color="${q}"/></linearGradient>`;
  const U = part !== 'low' ? `<g class="up"><rect width="400" height="300" fill="url(#${a}u)"/>${UP[u]()}</g>` : '';
  const L = part !== 'up' ? `<g class="low">${LOW[l](`url(#${a}l)`)}</g>` : '';
  return `<svg class="scene" viewBox="0 0 400 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${U && g('u', GUA8[u].c)}${L && g('l', GUA8[l].g)}</defs>${U}${L}</svg>`;
}
