// 실험실 안전교육: ① 안전 설비 찾기 → ② 보호장비 고르기 → ③ 이럴 땐 어떻게? → ④ 사고 대처 훈련 → ⑤ 안전 서약
import { FACILITIES, GEAR, DRESS, CARDS, DRILLS, PLEDGE } from './content.js';
import { roomSVG, pinXY } from './room.js';
import { figureSVG } from './figure.js';
import { toast } from './toast.js';
import { phoneDock } from './phone.js';

phoneDock(['#info', '#findPanel']);   // 휴대폰: 설명·찾기 패널을 그림 아래로

const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KEY = 'labSafety.v1';
const STEPS = ['시작', '안전 설비 찾기', '보호장비 고르기', '이럴 땐 어떻게?', '사고 대처 훈련', '안전 서약'];

const fresh = () => ({ step: 0, found: {}, misses: 0, dress: {}, cards: {}, drills: {}, pledge: [], name: '' });
let st;
try { st = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { st = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* 저장 못 해도 진행 */ } };

// 화면마다의 임시 상태
let dressIdx = 0, wear = [], cardIdx = 0, cardWrong = new Set(), drillIdx = 0, drillPicked = [], drillCrossed = new Set(), tiles = [];

$('room').innerHTML = roomSVG();
const svg = $('roomSvg');

/* ---------- 단계 표시 ---------- */
function doneOf(i) {
  if (i === 1) return Object.keys(st.found).length === FACILITIES.length;
  if (i === 2) return DRESS.every(d => st.dress[d.id]?.done);
  if (i === 3) return CARDS.every((_, k) => st.cards[k]?.done);
  if (i === 4) return DRILLS.every(d => st.drills[d.id]?.done);
  if (i === 5) return st.pledge.filter(Boolean).length === PLEDGE.length && !!st.name.trim();
  return false;
}
function renderSteps() {
  $('steps').innerHTML = STEPS.map((t, i) => i === 0 ? '' :
    `<button class="${i === st.step ? 'cur' : ''} ${doneOf(i) ? 'done' : ''}" data-i="${i}"><b>${doneOf(i) ? '✓' : i}</b><span>${t}</span></button>`).join('');
}
$('steps').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });

function go(i) {
  st.step = i; save();
  $('toasts').innerHTML = '';
  renderSteps();
  $('info').classList.remove('show');
  $('findPanel').hidden = i !== 1;
  $('sheet').hidden = i === 1;
  document.body.dataset.step = i;
  $('sheet').scrollTop = 0;
  [intro, find, dress, cards, drills, pledge][i]();
}
const nextBtn = (i, label = '다음 단계로 →') => `<button class="btn primary" data-go="${i}">${label}</button>`;
$('stage').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });

/* ---------- 0. 시작 ---------- */
function intro() {
  const any = Object.keys(st.found).length || Object.keys(st.cards).length;
  $('sheet').innerHTML = `
    <div class="intro">
      <p class="kicker">1모둠 · 실험실 안전교육</p>
      <h2>실험하기 전에, 안전부터 익혀요</h2>
      <p>지구과학실에서는 묽은 염산으로 광물을 감정하고, 고전압 방전관으로 스펙트럼을 보고, 망원경으로 태양을 관측해요.
      다치지 않고 실험하려면 무엇을 어디서 찾고, 어떻게 행동해야 할까요?</p>
      <ol class="plan">${STEPS.slice(1).map((t, i) => `<li><b>${i + 1}</b>${t}</li>`).join('')}</ol>
      <p class="src">내용 출처: 서울특별시교육청 「2023 과학실 안전관리 및 안전매뉴얼」 중 학생 실험실 행동 수칙</p>
      <div class="row">${any ? nextBtn(firstUndone(), '이어서 하기 →') + `<button class="btn" id="restart">처음부터 다시</button>` : nextBtn(1, '시작하기 →')}</div>
    </div>`;
  $('restart')?.addEventListener('click', () => { if (confirm('지금까지 한 기록을 지우고 처음부터 할까요?')) { st = fresh(); save(); clearPins(); go(1); } });
}
const firstUndone = () => [1, 2, 3, 4, 5].find(i => !doneOf(i)) || 5;

/* ---------- 1. 안전 설비 찾기 ---------- */
function find() {
  const n = Object.keys(st.found).length, all = n === FACILITIES.length;
  $('findPanel').innerHTML = `
    <div class="top"><h2>① 안전 설비 찾기</h2>
      <p>사고 때 바로 달려갈 수 있게, 그림에서 아래 설비를 찾아 눌러요.</p>
      <p class="count"><b>${n}</b> / ${FACILITIES.length}</p></div>
    <ul class="checklist">${FACILITIES.map(F => `<li class="${st.found[F.id] ? 'ok' : ''}" data-id="${F.id}">${st.found[F.id] ? '✓' : '○'} ${F.name}</li>`).join('')}</ul>
    <div class="row">${all ? nextBtn(2) : '<button class="btn" id="hint">💡 힌트</button>'}</div>`;
  const fp = $('findPanel').offsetHeight / $('stage').offsetHeight * 100;
  if (fp) $('stage').style.setProperty('--fp', fp.toFixed(1) + '%');
  $('hint')?.addEventListener('click', hint);
  drawPins();
}
function drawPins() {
  $('pins').innerHTML = Object.keys(st.found).map(id => {
    const [x, y] = pinXY(id);
    return `<g class="pin" data-id="${id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="drop"><path d="M0 0 L-9 -16 A13 13 0 1 1 9 -16 Z" fill="#2e7d4f" stroke="#fff" stroke-width="2.5"/><text y="-17" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">✓</text></g></g>`;
  }).join('');
}
const clearPins = () => { $('pins').innerHTML = ''; };
function hint() {
  const left = FACILITIES.filter(F => !st.found[F.id]);
  if (!left.length) return;
  const F = left[0];
  const el = svg.querySelector(`.spot[data-id="${F.id}"]`);
  el.classList.add('flash');
  setTimeout(() => el.classList.remove('flash'), 1800);
  toast('tip', `반짝이는 곳이 「${F.name}」이에요. 눌러서 설명을 읽어요.`);
}
function showInfo(F) {
  $('info').innerHTML = `<span class="ico">✓</span><div><h3>${esc(F.name)}</h3><p>${esc(F.text)}</p></div><button class="x" aria-label="닫기">✕</button>`;
  $('info').classList.add('show');
  $('info').querySelector('.x').onclick = () => $('info').classList.remove('show');
}
svg.addEventListener('click', e => {
  if (st.step !== 1) return;
  const el = e.target.closest('.spot, .pin');
  if (!el) {
    st.misses++; save();
    $('info').classList.remove('show');
    if (st.misses % 3 === 0) toast('tip', '찾기 어려우면 「💡 힌트」를 눌러 봐요.');
    else toast('tip', '거기엔 없어요. 목록을 보고 다시 찾아봐요.');
    return;
  }
  const F = FACILITIES.find(x => x.id === el.dataset.id);
  const isNew = !st.found[F.id];
  st.found[F.id] = true; save();
  showInfo(F);
  if (isNew) {
    find(); renderSteps();
    if (doneOf(1)) toast('ok', '안전 설비를 모두 찾았어요! 실험 전에 늘 위치를 떠올려요.');
  }
});
$('findPanel').addEventListener('click', e => {
  const li = e.target.closest('li[data-id]');
  if (li && st.found[li.dataset.id]) showInfo(FACILITIES.find(x => x.id === li.dataset.id));
});

/* ---------- 2. 보호장비 고르기 ---------- */
const SLOT = { coat: 'body', glasses: 'eye', goggles: 'eye', nitrile: 'hand', cryo: 'hand', heat: 'hand', mask: 'face', sneakers: 'feet', slippers: 'feet' };
const glove = (c, d) => `<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M7 23v-8L3.6 10.6a1.6 1.6 0 0 1 2.5-2L8 10.5V4.5a1.5 1.5 0 0 1 3 0V10V3a1.5 1.5 0 0 1 3 0v7V4.5a1.5 1.5 0 0 1 3 0V11V7a1.5 1.5 0 0 1 3 0v8c0 4.5-2.5 8-6 8Z" fill="${c}" stroke="${d}" stroke-width="1.3"/><rect x="6.5" y="19" width="11" height="4" rx="1" fill="${d}"/></svg>`;
const GEAR_ICON = { coat: '🥼', glasses: '👓', goggles: '🥽', nitrile: glove('#5b8def', '#3f6fd1'), cryo: glove('#8fa3b8', '#5f7389'), heat: glove('#e0762b', '#a8521a'), mask: '😷', sneakers: '👟', slippers: '🩴' };
const josa = (w, a, b) => { const base = w.replace(/\s*\(.*\)$/, ''); const c = base.charCodeAt(base.length - 1) - 0xac00; return w + (c >= 0 && c % 28 ? a : b); };
function dress() {
  const D = DRESS[dressIdx], rec = st.dress[D.id];
  $('sheet').innerHTML = `
    <div class="head"><h2>② 보호장비 고르기</h2>
      <div class="tabs">${DRESS.map((d, i) => `<button class="${i === dressIdx ? 'cur' : ''} ${st.dress[d.id]?.done ? 'done' : ''}" data-d="${i}">${d.emoji} ${st.dress[d.id]?.done ? '✓' : i + 1}</button>`).join('')}</div></div>
    <div class="dress">
      <div class="fig" id="fig">${figureSVG(wear, D.wearsGlasses)}</div>
      <div class="pick">
        <h3>${D.emoji} ${esc(D.title)}</h3>
        <p class="story">${esc(D.story)}</p>
        <p class="ask">이 실험에 맞는 보호장비를 골라 입혀요. (눈·손·발은 하나씩만)</p>
        <div class="gear">${Object.entries(GEAR).map(([k, g]) => `<button class="${wear.includes(k) ? 'on' : ''} g-${k}" data-g="${k}"><span>${GEAR_ICON[k]}</span>${g.name}</button>`).join('')}</div>
        <div id="dressFb" class="fb">${rec?.done ? okDress(D) : ''}</div>
        <div class="row">${rec?.done ? (dressIdx < DRESS.length - 1 ? `<button class="btn primary" id="nextDress">다음 실험 →</button>` : '') : `<button class="btn primary" id="check">착용 완료!</button>`}
          ${doneOf(2) ? nextBtn(3) : ''}</div>
      </div>
    </div>`;
  $('sheet').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { dressIdx = +b.dataset.d; wear = st.dress[DRESS[dressIdx].id]?.done ? DRESS[dressIdx].need.map(n => Array.isArray(n) ? n[1] : n) : []; dress(); });
  $('sheet').querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
    const k = b.dataset.g;
    if (wear.includes(k)) wear = wear.filter(x => x !== k);
    else wear = [...wear.filter(x => SLOT[x] !== SLOT[k]), k];
    $('fig').innerHTML = figureSVG(wear, D.wearsGlasses);
    $('sheet').querySelectorAll('[data-g]').forEach(x => x.classList.toggle('on', wear.includes(x.dataset.g)));
  });
  $('check')?.addEventListener('click', checkDress);
  $('nextDress')?.addEventListener('click', () => { dressIdx++; wear = []; dress(); });
}
function okDress(D) {
  return `<p class="good">✅ 알맞게 입었어요!</p><ul>${D.need.map(n => { const k = Array.isArray(n) ? (n.find(x => wear.includes(x)) || n[0]) : n; return `<li><b>${GEAR[k].name}</b>: ${esc(GEAR[k].why)}</li>`; }).join('')}</ul>`;
}
function checkDress() {
  const D = DRESS[dressIdx];
  const missing = D.need.filter(n => Array.isArray(n) ? !n.some(x => wear.includes(x)) : !wear.includes(n));
  const wrong = wear.filter(k => D.bad.includes(k) || D.badWhy[k]);
  const extra = wear.filter(k => !wrong.includes(k) && !D.need.flat().includes(k));
  const rec = st.dress[D.id] || { tries: 0 };
  rec.tries++;
  let html = '';
  if (!missing.length && !wrong.length) {
    rec.done = true; rec.first = rec.tries === 1;
    toast('ok', `${D.title}: 준비 완료!`);
    html = okDress(D) + (extra.length ? `<p class="note">💡 ${extra.map(k => GEAR[k].name).join(', ')}: ${extra.map(k => esc(GEAR[k].why)).join(' ')} 이 실험에 꼭 필요하진 않아요.</p>` : '');
  } else {
    const lines = [];
    for (const k of wrong) lines.push(`<li class="bad">⛔ <b>${GEAR[k].name}</b>: ${esc(D.badWhy[k] || GEAR[k].why)}</li>`);
    for (const n of missing) {
      const name = Array.isArray(n) ? n.map(x => GEAR[x].name).join(' 또는 ') : GEAR[n].name;
      if (Array.isArray(n) || !wrong.some(k => SLOT[k] === SLOT[n])) lines.push(`<li>⚠️ ${josa(name, '이', '가')} 빠졌어요.</li>`);
    }
    if (wrong.length) toast('danger', D.badWhy[wrong[0]] || GEAR[wrong[0]].why);
    else toast('warn', '아직 빠진 보호장비가 있어요.');
    html = `<ul>${lines.join('')}</ul>`;
  }
  st.dress[D.id] = rec; save();
  if (rec.done) { dress(); renderSteps(); } else $('dressFb').innerHTML = html;
}

/* ---------- 3. 이럴 땐 어떻게? ---------- */
function cards() {
  const C = CARDS[cardIdx], rec = st.cards[cardIdx];
  const solved = rec?.done;
  $('sheet').innerHTML = `
    <div class="head"><h2>③ 이럴 땐 어떻게?</h2>
      <div class="dots">${CARDS.map((_, k) => `<button class="${k === cardIdx ? 'cur' : ''} ${st.cards[k]?.done ? (st.cards[k].first ? 'done' : 'retry') : ''}" data-c="${k}" aria-label="${k + 1}번">${k + 1}</button>`).join('')}</div></div>
    <div class="qcard">
      <div class="emoji">${C.emoji}</div>
      <p class="q">${esc(C.q)}</p>
      <div class="answers">${C.a.map((a, k) => `<button data-a="${k}" class="${solved && a.ok ? 'right' : cardWrong.has(k) ? 'wrong' : ''}" ${solved ? 'disabled' : ''}>${esc(a.t)}</button>`).join('')}</div>
      <div class="fb">${solved ? `<p class="good">✅ ${esc(C.why)}</p>` : ''}</div>
      <div class="row">${solved ? (cardIdx < CARDS.length - 1 ? `<button class="btn primary" id="nextCard">다음 →</button>` : '') : ''}${doneOf(3) ? nextBtn(4) : ''}</div>
    </div>`;
  $('sheet').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cardIdx = +b.dataset.c; cardWrong = new Set(); cards(); });
  $('sheet').querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    const k = +b.dataset.a;
    if (C.a[k].ok) {
      st.cards[cardIdx] = { done: true, first: cardWrong.size === 0 }; save();
      toast('ok', cardWrong.size ? '맞아요! 이제 기억해요.' : '정답!');
      cards(); renderSteps();
      if (doneOf(3)) toast('ok', '모든 상황 카드를 해결했어요!');
    } else {
      cardWrong.add(k);
      b.classList.add('wrong', 'shake');
      toast('warn', '그렇게 하면 위험해요. 다시 골라 봐요.');
    }
  });
  $('nextCard')?.addEventListener('click', () => {
    const nx = CARDS.findIndex((_, k) => k > cardIdx && !st.cards[k]?.done);
    cardIdx = nx >= 0 ? nx : cardIdx + 1; cardWrong = new Set(); cards();
  });
}

/* ---------- 4. 사고 대처 훈련 ---------- */
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function startDrill(i) {
  drillIdx = i; drillPicked = []; drillCrossed = new Set();
  const D = DRILLS[i];
  tiles = shuffle([...D.steps.map((t, k) => ({ t, k })), ...D.wrong.map(([t, why]) => ({ t, why }))]);
  if (st.drills[D.id]?.done) drillPicked = D.steps.map((_, k) => k);
}
function drills() {
  if (!tiles.length) startDrill(drillIdx);
  const D = DRILLS[drillIdx], rec = st.drills[D.id], done = drillPicked.length === D.steps.length;
  $('sheet').innerHTML = `
    <div class="head"><h2>④ 사고 대처 훈련</h2>
      <div class="tabs">${DRILLS.map((d, i) => `<button class="${i === drillIdx ? 'cur' : ''} ${st.drills[d.id]?.done ? 'done' : ''}" data-r="${i}" title="${esc(d.title)}">${d.emoji}</button>`).join('')}</div></div>
    <div class="drill">
      <div class="scene"><div class="emoji">${D.emoji}</div><h3>${esc(D.title)}</h3><p>해야 할 일을 <b>순서대로</b> 눌러요. 하면 안 되는 행동도 섞여 있어요.</p>
        <ol class="mine">${D.steps.map((t, k) => `<li class="${k < drillPicked.length ? 'ok' : ''}">${k < drillPicked.length ? esc(t) : ''}</li>`).join('')}</ol>
        ${done ? `<p class="good">✅ 잘 대처했어요!${D.note ? ' ' + esc(D.note) : ''}</p>` : ''}
      </div>
      <div class="tiles">${tiles.map((x, i) => {
        const used = x.k !== undefined && x.k < drillPicked.length, crossed = drillCrossed.has(i);
        return `<button data-t="${i}" class="${used ? 'used' : ''} ${crossed ? 'crossed' : ''}" ${used || crossed || done ? 'disabled' : ''}>${esc(x.t)}${crossed ? `<small>${esc(x.why)}</small>` : ''}</button>`;
      }).join('')}</div>
    </div>
    <div class="row">${done && drillIdx < DRILLS.length - 1 ? `<button class="btn primary" id="nextDrill">다음 상황 →</button>` : ''}${done ? `<button class="btn" id="again">다시 해 보기</button>` : ''}${doneOf(4) ? nextBtn(5) : ''}</div>`;
  $('sheet').querySelectorAll('[data-r]').forEach(b => b.onclick = () => { startDrill(+b.dataset.r); drills(); });
  $('sheet').querySelectorAll('[data-t]').forEach(b => b.onclick = () => pickTile(+b.dataset.t, b));
  $('nextDrill')?.addEventListener('click', () => { const nx = DRILLS.findIndex((d, k) => k > drillIdx && !st.drills[d.id]?.done); startDrill(nx >= 0 ? nx : drillIdx + 1); drills(); });
  $('again')?.addEventListener('click', () => { startDrill(drillIdx); drillPicked = []; drills(); });
}
function pickTile(i, b) {
  const D = DRILLS[drillIdx], x = tiles[i];
  const rec = st.drills[D.id] || { mistakes: 0 };
  if (x.why) {
    drillCrossed.add(i); rec.mistakes++;
    toast('danger', x.why);
  } else if (x.k !== drillPicked.length) {
    rec.mistakes++;
    b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400);
    toast('warn', '그보다 먼저 해야 할 일이 있어요.');
    st.drills[D.id] = rec; save();
    return;
  } else {
    drillPicked.push(x.k);
    if (drillPicked.length === D.steps.length) {
      if (!rec.done) rec.perfect = rec.mistakes === 0;
      rec.done = true;
      toast('ok', rec.mistakes ? '대처 완료! 틀린 행동은 꼭 기억해 둬요.' : '완벽한 대처!');
    }
  }
  st.drills[D.id] = rec; save();
  drills(); renderSteps();
}

/* ---------- 5. 안전 서약 ---------- */
function summary() {
  const nf = Object.keys(st.found).length;
  const dFirst = DRESS.filter(d => st.dress[d.id]?.first).length, dDone = DRESS.filter(d => st.dress[d.id]?.done).length;
  const cFirst = CARDS.filter((_, k) => st.cards[k]?.first).length, cDone = CARDS.filter((_, k) => st.cards[k]?.done).length;
  const rPerf = DRILLS.filter(d => st.drills[d.id]?.perfect).length, rDone = DRILLS.filter(d => st.drills[d.id]?.done).length;
  return [
    ['① 안전 설비 찾기', `${nf} / ${FACILITIES.length} 찾음`, st.misses ? `헛짚은 곳 ${st.misses}번` : ''],
    ['② 보호장비 고르기', `${dDone} / ${DRESS.length} 완료`, `한 번에 맞힘 ${dFirst}`],
    ['③ 이럴 땐 어떻게?', `${cDone} / ${CARDS.length} 해결`, `한 번에 맞힘 ${cFirst}`],
    ['④ 사고 대처 훈련', `${rDone} / ${DRILLS.length} 완료`, `실수 없이 ${rPerf}`],
  ];
}
function pledge() {
  const rows = summary();
  const missed = CARDS.map((C, k) => ({ C, r: st.cards[k] })).filter(x => x.r?.done && !x.r.first);
  $('sheet').innerHTML = `
    <div class="head"><h2>⑤ 안전 서약</h2></div>
    <div class="pledge">
      <div class="col">
        <h3>나의 안전교육 결과</h3>
        <table class="res">${rows.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td><td class="sub">${r[2]}</td></tr>`).join('')}</table>
        ${missed.length ? `<h4>다시 볼 내용 (처음에 틀린 상황)</h4><ul class="missed">${missed.map(x => `<li>${x.C.emoji} ${esc(x.C.why)}</li>`).join('')}</ul>` : ''}
      </div>
      <div class="col">
        <h3>나의 다짐</h3>
        <ul class="vows">${PLEDGE.map((p, i) => `<li><label><input type="checkbox" data-p="${i}" ${st.pledge[i] ? 'checked' : ''}> ${esc(p)}</label></li>`).join('')}</ul>
        <label class="name">학번·이름 <input id="who" value="${esc(st.name)}" placeholder="예) 20301 홍길동" maxlength="30"></label>
        <div class="row">
          <button class="btn primary" id="print">🖨️ 결과 인쇄 · PDF 저장</button>
          <a class="btn" href="https://taek31231.github.io/virtual_earth_science_lab/">🏫 지구과학실로</a>
        </div>
        <p id="pledgeMsg" class="note"></p>
      </div>
    </div>`;
  $('sheet').querySelectorAll('[data-p]').forEach(c => c.onchange = () => { st.pledge[+c.dataset.p] = c.checked; save(); renderSteps(); });
  $('who').oninput = e => { st.name = e.target.value; save(); renderSteps(); };
  $('print').onclick = () => {
    if (!doneOf(5)) { toast('warn', '다짐에 모두 체크하고 학번·이름을 적어요.'); return; }
    printout(); window.print();
  };
}
function printout() {
  const d = new Date();
  $('printout').innerHTML = `
    <h1>지구과학실 안전교육 이수 확인</h1>
    <p class="who">${esc(st.name)} · ${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.</p>
    <table>${summary().map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>
    <h2>나의 다짐</h2><ul>${PLEDGE.map(p => `<li>☑ ${esc(p)}</li>`).join('')}</ul>
    <p class="sign">서명: ____________________</p>
    <p class="src">용산고 지구과학실 · 가상 실험실 튜토리얼 / 내용: 서울특별시교육청 「2023 과학실 안전관리 및 안전매뉴얼」</p>`;
}

go(st.step || 0);
