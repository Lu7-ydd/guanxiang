{
const $ = (s, r = document) => r.querySelector(s), view = $('#view');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const TOPIC = ['事业', '感情', '财务', '抉择'];
const POS = ['初', '二', '三', '四', '五', '上'];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- 存储 ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('gx.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('gx.' + k, JSON.stringify(v)); return true; } catch { return false; } }
};
let log = store.get('log', []), draft = store.get('draft', { q: '', t: 0 }), cast = null;

/* ---------- 卦理 ---------- */
// 每爻一数：6 老阴、7 少阳、8 少阴、9 老阳；数组自初爻至上爻
const byBits = Object.fromEntries(GUA.map((g, i) => [g.b, i]));
const bitsOf = v => v.map(n => n % 2).join('');
const changed = v => v.map(n => n === 6 ? 1 : n === 9 ? 0 : n % 2).join('');
const yaoName = (i, yang) => {
  const s = yang ? '九' : '六';
  return i === 0 ? '初' + s : i === 5 ? '上' + s : s + POS[i];
};
const toss = () => { const a = crypto.getRandomValues(new Uint8Array(3)); return [...a].map(n => n & 1); }; // 1 为背，0 为字
const valueOf = coins => 6 + coins.reduce((a, b) => a + b);

// 朱熹《易学启蒙》取辞法：依动爻多少决定读哪一条
function read(v) {
  const A = byBits[bitsOf(v)], B = byBits[changed(v)], mv = [], st = [];
  v.forEach((n, i) => (n === 6 || n === 9 ? mv : st).push(i));
  const yao = (g, i) => ({ t: yaoName(i, +GUA[g].b[i]) + '，' + GUA[g].yao[i], p: GUA[g].jie[i] });
  const ci = g => ({ t: GUA[g].n + '，' + GUA[g].ci, p: GUA[g].zong });
  const r = { A, B, mv, items: [], hot: { [A]: [], [B]: [] } };
  if (!mv.length) r.rule = '六爻都没有动，局面稳定，以本卦卦辞为断。';
  else if (mv.length === 1) { r.items = [yao(A, mv[0])]; r.rule = '一爻动，以这条动爻的爻辞为断。'; }
  else if (mv.length === 2) { r.items = [yao(A, mv[1]), yao(A, mv[0])]; r.rule = '两爻动，看两条动爻的爻辞，以上面一爻为主。'; }
  else if (mv.length === 3) { r.items = [ci(B)]; r.rule = '三爻动，本卦与变卦的卦辞合看，以本卦为主。这里是变卦的卦辞。'; }
  else if (mv.length === 4) { r.items = [yao(B, st[0]), yao(B, st[1])]; r.rule = '四爻动，看变卦中两条不动之爻，以下面一爻为主。'; }
  else if (mv.length === 5) { r.items = [yao(B, st[0])]; r.rule = '五爻动，看变卦中唯一不动的那一爻。'; }
  else if (A < 2) { r.items = [{ t: (A ? '用六，' : '用九，') + GUA[A].yao[6], p: GUA[A].jie[6] }]; r.rule = `六爻全动，${GUA[A].n}卦以${A ? '用六' : '用九'}为断。`; }
  else { r.items = [ci(B)]; r.rule = '六爻全动，以变卦的卦辞为断。'; }
  return r;
}

/* ---------- 小部件 ---------- */
const lines = (b, mv = []) => `<span class="gua" aria-hidden="true">${[...b].map((c, i) => `<i class="${+c ? 'y' : ''} ${mv.includes(i) ? 'm' : ''}"></i>`).join('')}</span>`;
const date = t => new Date(t).toLocaleString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
const coin = back => `<svg viewBox="0 0 100 100" role="img" aria-label="${back ? '背面' : '字面'}"><circle cx="50" cy="52" r="46" fill="#5e3d16"/><circle cx="50" cy="49" r="46" fill="#c08c3e"/><circle cx="50" cy="49" r="39" fill="#a87430"/><path d="M4 49a46 46 0 0 1 92 0A46 46 0 0 0 4 49Z" fill="#e3b768"/><path d="M34 33H66V65H34Z" fill="#e3b768"/><path d="M39 38H61V60H39Z" fill="var(--bg)"/>${back
  ? '<path d="M38 22A16 16 0 0 0 62 22" fill="none" stroke="#f0cd86" stroke-width="4" stroke-linecap="round"/>'
  : `<g fill="#fbe3ac" font-family="Fangsong,STFangsong,serif" font-size="20" text-anchor="middle"><text x="50" y="29">观</text><text x="50" y="84">象</text><text x="77" y="56">通</text><text x="23" y="56">宝</text></g>`}</svg>`;
const yaoList = (g, hot = []) => `<ol class="yao">${GUA[g].yao.map((y, i) => `<li class="${hot.includes(i) ? 'hot' : ''}"><p class="jing">${i === 6 ? (g ? '用六' : '用九') : yaoName(i, +GUA[g].b[i])}，${y}</p><p>${GUA[g].jie[i]}</p></li>`).join('')}</ol>`;
let tt;
function toast(msg, act, fn) {
  const t = $('#toast'); t.textContent = msg; t.className = 'on'; clearTimeout(tt);
  if (act) { const b = document.createElement('button'); b.className = 'link'; b.textContent = act; b.onclick = () => { t.className = ''; fn(); }; t.append(b); }
  tt = setTimeout(() => t.className = '', act ? 6000 : 2400);
}

/* ---------- 起卦页 ---------- */
function ask() {
  view.innerHTML = `<div class="ask"><div class="pic">${scene('010001')}<h1>观象</h1></div>
  <form id="f"><textarea id="q" rows="2" maxlength="120" aria-label="想问的事" placeholder="心里想着一件事，写下来">${esc(draft.q)}</textarea>
  <fieldset class="chips" aria-label="问题类别">${TOPIC.map((t, i) => `<div><input type="radio" name="t" id="t${i}" value="${i}" ${i === draft.t ? 'checked' : ''}><label for="t${i}">${t}</label></div>`).join('')}</fieldset>
  <div id="again" class="again" hidden></div><button class="main">起卦</button></form></div>`;
  const f = $('#f'), q = $('#q');
  let warned = '';
  f.oninput = () => { draft = { q: q.value, t: +f.t.value }; store.set('draft', draft); $('#again').hidden = true; };
  f.onsubmit = e => {
    e.preventDefault(); draft = { q: q.value.trim(), t: +f.t.value };
    // 蒙卦："初筮告，再三渎，渎则不告"
    const old = draft.q && log.find(r => r.q === draft.q && new Date(r.at).toDateString() === new Date().toDateString());
    if (old && warned !== draft.q) {
      warned = draft.q; const a = $('#again'); a.hidden = false;
      a.innerHTML = `这件事今天已经问过，得${GUA[byBits[bitsOf(old.v)]].full}。同一件事反复问，反而看不清。<br><a href="#r-${old.id}" style="color:inherit">看上次的卦</a>，或再按一次起卦。`;
      return;
    }
    cast = { v: [] }; location.hash = 'toss';
  };
}

/* ---------- 掷钱页 ---------- */
let shakeOn = false, shakeAt = 0, throwNow = null;
function onMotion(e) {
  const a = e.accelerationIncludingGravity; if (!a || !throwNow) return;
  const f = Math.hypot(a.x, a.y, a.z);
  if (f > 22 && Date.now() - shakeAt > 1100) { shakeAt = Date.now(); throwNow(); }
}
async function enableShake() {
  try {
    if (DeviceMotionEvent.requestPermission && await DeviceMotionEvent.requestPermission() !== 'granted') return toast('没有得到动作权限，点按钮也能掷');
    if (!shakeOn) addEventListener('devicemotion', onMotion);
    shakeOn = true; $('#shake')?.remove(); say('握住手机摇一摇');
  } catch { toast('这里用不了摇一摇，点按钮也能掷'); }
}
const say = s => { const p = $('#say'); if (p) p.textContent = s; };

function tossView() {
  if (!cast) return location.replace('#ask');
  const me = cast, KIND = { 6: '老阴，动', 7: '少阳', 8: '少阴', 9: '老阳，动' };
  const canShake = 'DeviceMotionEvent' in window && self === top && matchMedia('(pointer:coarse)').matches && !shakeOn;
  view.innerHTML = `<div class="toss"><div class="stage"><button class="x" id="quit">返回</button><ol>${POS.map(() => '<li></li>').join('')}</ol></div>
  <div class="hand"><div class="coins">${coin(0)}${coin(1)}${coin(0)}</div><p id="say" aria-live="polite"></p>
  <button class="main" id="go"></button><div class="chips" id="real" hidden>${[0, 1, 2, 3].map(n => `<button type="button" class="main" data-n="${n}" style="font-size:18px" aria-label="${n} 个背面">${n} 背</button>`).join('')}</div>
  <div class="row"><button class="link" id="all">一次掷完</button>${canShake ? '<button class="link" id="shake">用摇一摇</button>' : ''}<button class="link" id="own">用自己的铜钱</button></div></div></div>`;
  const stage = $('.stage'), go = $('#go'), lis = stage.querySelectorAll('li'); let busy = false, real = false;
  const alive = () => cast === me && location.hash === '#toss';
  const label = () => { go.textContent = me.v.length ? `掷第${'一二三四五六'[me.v.length]}次` : '掷铜钱'; };
  const paint = part => {
    const b = bitsOf(me.v).padEnd(6, '0'); stage.insertAdjacentHTML('afterbegin', scene(b, part));
    const s = stage.firstElementChild; if (part === 'up') { const l = stage.children[1]; stage.insertBefore(l, null); stage.insertBefore(stage.querySelector('ol'), null); }
    s.getBoundingClientRect(); s.classList.add('on');
  };
  const put = async val => {
    const i = me.v.length; me.v.push(val);
    lis[i].className = 'set' + (val % 2 ? ' yang' : ''); lis[i].innerHTML = `<b>${KIND[val]}</b>`;
    say(real && i < 5 ? `第${'一二三四五六'[i + 1]}次，三枚里有几个背面？` : `${yaoName(i, val % 2)}，${KIND[val]}`);
    if (i === 2) paint('low');
    if (i < 5) return label();
    paint('up'); say('卦成'); document.querySelectorAll('.hand button').forEach(b => b.disabled = true);
    await wait(calm ? 300 : 1900); if (!alive()) return;
    const r = { id: Date.now().toString(36), at: Date.now(), q: draft.q, t: draft.t, v: me.v, note: '' };
    log.unshift(r); if (!store.set('log', log)) toast('本机存储不可用，这一卦不会保留');
    draft = { q: '', t: draft.t }; store.set('draft', draft); cast = null; location.replace('#r-' + r.id);
  };
  const one = async () => {
    if (busy || real || me.v.length > 5 || !alive()) return; busy = true; go.disabled = true;
    const c = toss(), box = $('.coins');
    if (!calm) await Promise.all([...box.children].map((el, i) => el.animate([
      { transform: 'none' }, { transform: `translateY(-150px) rotateX(${900 + i * 180}deg) rotate(${i * 30 - 30}deg)`, offset: .45, easing: 'ease-in' },
      { transform: 'translateY(0) rotateX(1800deg)', offset: .85 }, { transform: 'translateY(-10px) rotateX(1800deg)', offset: .92 }, { transform: 'rotateX(1800deg)' }],
      { duration: 780 + i * 90, easing: 'ease-out' }).finished.catch(() => {})));
    if (!alive()) return;
    box.innerHTML = c.map(coin).join(''); busy = false; go.disabled = false; await put(valueOf(c));
  };
  throwNow = one; label(); say('想着你的问题，掷六次，自下而上成卦');
  go.onclick = one; $('#quit').onclick = () => { cast = null; location.replace('#ask'); };
  $('#all').onclick = async () => { $('#all').disabled = true; while (alive() && me.v.length < 6 && !real) { if (busy) { await wait(80); continue; } await one(); await wait(120); } };
  $('#shake')?.addEventListener('click', enableShake);
  $('#own').onclick = () => { if (busy) return; real = !real; $('#real').hidden = !real; go.hidden = real; $('.coins').hidden = real; $('.coins').style.display = real ? 'none' : ''; $('#all').hidden = real;
    $('#own').textContent = real ? '改用这里的铜钱' : '用自己的铜钱'; say(real ? `第${'一二三四五六'[me.v.length]}次，三枚里有几个背面？` : '接着掷'); };
  $('#real').onclick = e => { const n = e.target.dataset.n; if (n && me.v.length < 6) put(6 + +n); };
}

/* ---------- 卦页 ---------- */
const poster = g => `<div class="poster"><button class="back" id="back">返回</button>${scene(g.b)}<h1>${g.full}</h1></div>`;
const yiji = g => `<section><dl class="yj"><div><dt>宜</dt><dd>${g.yi}</dd></div><div><dt>忌</dt><dd>${g.ji}</dd></div></dl></section>`;
const asks = (g, skip) => `<dl class="asks">${TOPIC.map((t, i) => i === skip ? '' : `<dt>${t}</dt><dd>${g.ask[i]}</dd>`).join('')}</dl>`;
const xiang = g => `<section><h3>象传</h3><p class="jing" style="font-size:21px">${g.xiang}</p></section>`;

function result(id) {
  const r = log.find(x => x.id === id); if (!r) return location.replace('#log');
  const d = read(r.v), g = GUA[d.A], h = GUA[d.B], has = d.mv.length > 0;
  view.innerHTML = `${poster(g)}<div class="cap"><div><h2>${g.zhu}</h2><p>第 ${d.A + 1} 卦，${g.py}</p></div>${lines(g.b, d.mv)}</div>
  <section>${r.q ? `<p class="q">${esc(r.q)}</p>` : ''}<p class="meta">问${TOPIC[r.t]}，${date(r.at)}</p></section>
  <section><h3>卦辞</h3><p class="jing">${g.ci}</p><p>${g.zong}</p></section>
  <section class="move">${has ? `<h3>${d.items.length > 1 ? '先看第一条' : '这一卦的关键'}</h3>${d.items.map(x => `<p class="jing">${x.t}</p><p>${x.p}</p>`).join('')}` : '<h3>六爻安静</h3><p>没有动爻，也就没有变卦。眼前的局面会延续一段时间，照卦辞去做就好。</p>'}<p class="rule">${d.rule}</p></section>
  <section><h3>${TOPIC[r.t]}</h3><p>${g.ask[r.t]}</p></section>${yiji(g)}
  ${has ? `<section><h3>往后的走向</h3><a class="to" href="#g-${d.B + 1}">${scene(h.b)}<div><strong>${h.full}</strong><p>${h.zhu}。${h.ask[r.t]}</p></div></a></section>` : ''}
  ${xiang(g)}
  <details><summary>其他方面</summary>${asks(g, r.t)}<br></details>
  <details style="margin-top:0;border-top:0"><summary>${g.n}卦全部爻辞</summary>${yaoList(d.A, d.mv)}</details>
  <section class="note"><h3>记一笔</h3><textarea id="note" rows="2" maxlength="600" placeholder="当时的想法，或后来的结果">${esc(r.note)}</textarea></section>
  <div class="end"><button class="main" id="re">再问一件事</button><button class="link" id="copy">复制这一卦</button><small>卦象是一面镜子，帮你把事情想清楚。健康、法律和大额财务上的决定，请以专业意见为准。</small></div>`;
  $('#back').onclick = () => location.hash = 'log'; $('#re').onclick = () => location.hash = 'ask';
  $('#note').oninput = e => { r.note = e.target.value; store.set('log', log); };
  $('#copy').onclick = () => copy(textOf(r));
}
function textOf(r) {
  const d = read(r.v), g = GUA[d.A];
  return [`${date(r.at)} 问${TOPIC[r.t]}${r.q ? '：' + r.q : ''}`, `得${g.full}${d.mv.length ? '，变' + GUA[d.B].full : ''}（${g.zhu}）`, g.ci, g.zong, ...d.items.map(x => x.t + '\n' + x.p), `${TOPIC[r.t]}：${g.ask[r.t]}`, `宜${g.yi}；忌${g.ji}`, r.note && '记：' + r.note].filter(Boolean).join('\n');
}
async function copy(s) { try { await navigator.clipboard.writeText(s); toast('已复制'); } catch { toast('没能复制，请再试一次'); } }

let fromBook = '#book';
function page(n) {
  const g = GUA[n - 1]; if (!g) return location.replace('#book');
  view.innerHTML = `${poster(g)}<div class="cap"><div><h2>${g.zhu}</h2><p>第 ${n} 卦，${g.py}</p></div>${lines(g.b)}</div>
  <section><h3>卦辞</h3><p class="jing">${g.ci}</p><p>${g.zong}</p></section>${xiang(g)}${yiji(g)}<section><h3>所问</h3>${asks(g)}</section>
  <section><h3>爻辞</h3>${yaoList(n - 1)}</section><div class="end"></div>`;
  $('#back').onclick = () => location.hash = fromBook;
}

/* ---------- 卦典、记录 ---------- */
let find = '', bookY = 0;
function book() {
  view.innerHTML = `<div class="head"><h1>六十四卦</h1><input id="find" type="search" aria-label="查找卦" placeholder="卦名、拼音或序号" value="${esc(find)}"></div><div class="grid"></div><p class="none" id="nil" hidden>没有找到这一卦，换个名字试试。</p>`;
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f\s]/g, '').toLowerCase(), grid = $('.grid');
  grid.innerHTML = GUA.map((g, i) => `<a href="#g-${i + 1}">${scene(g.b)}<small>${i + 1}</small>${g.n}</a>`).join('');
  const run = () => { const k = plain(find.trim()); let n = 0; [...grid.children].forEach((a, i) => { const g = GUA[i], ok = !k || g.full.includes(k) || plain(g.py).startsWith(k) || String(i + 1) === k || g.zhu.includes(k); a.hidden = !ok; a.style.display = ok ? '' : 'none'; n += ok; }); $('#nil').hidden = n > 0; };
  $('#find').oninput = e => { find = e.target.value; run(); }; run();
}
function logView() {
  view.innerHTML = `<div class="head"><h1>记录</h1></div>${log.length ? `<ul class="log">${log.map(r => { const d = read(r.v), g = GUA[d.A]; return `<li><a href="#r-${r.id}">${scene(g.b)}<div><b>${g.full}${d.mv.length ? ' 变 ' + GUA[d.B].full : ''}</b><span>${esc(r.q || '问' + TOPIC[r.t])}</span><span class="meta">${date(r.at)}</span></div></a><button data-id="${r.id}" aria-label="删除${g.full}">删除</button></li>`; }).join('')}</ul><div class="end"><button class="link" id="allcopy">复制全部记录</button><small>记录只存在这部手机上。从主屏幕删除观象，记录也会一起删除，重要的可以先复制到备忘录。</small></div>`
    : '<div class="none"><p>还没有占过卦。每一卦都会自动留在这里，过些日子回头看，常常别有体会。</p><a class="main" style="display:grid;place-items:center;text-decoration:none" href="#ask">去起一卦</a></div>'}`;
  view.querySelectorAll('.log button').forEach(b => b.onclick = () => {
    const i = log.findIndex(r => r.id === b.dataset.id), [r] = log.splice(i, 1); store.set('log', log); logView();
    toast('已删除', '撤销', () => { log.splice(i, 0, r); store.set('log', log); if (location.hash === '#log') logView(); });
  });
  if (log.length) $('#allcopy').onclick = () => copy(log.map(textOf).join('\n\n————\n\n'));
}

/* ---------- 路由 ---------- */
let last = '';
function route() {
  const h = location.hash.slice(1) || 'ask', [k, a] = [h.split('-')[0], h.slice(h.indexOf('-') + 1)];
  if (last === 'book') bookY = scrollY;
  if (k === 'g' && last !== h) fromBook = last.startsWith('r-') ? '#' + last : last.startsWith('g-') ? fromBook : '#book';
  throwNow = null;
  ({ ask, toss: tossView, r: () => result(a), g: () => page(+a), book, log: logView }[k] || ask)();
  document.body.classList.toggle('full', k === 'toss');
  const tab = { r: 'log', g: 'book', toss: 'ask' }[k] || k;
  document.querySelectorAll('#tabs a').forEach(x => x.hash === '#' + tab ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  scrollTo(0, k === 'book' && last.startsWith('g-') ? bookY : 0); last = h;
}
addEventListener('hashchange', route); route();

/* ---------- 离线 ---------- */
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && self === top) navigator.serviceWorker.register('sw.js').catch(() => {});
}
