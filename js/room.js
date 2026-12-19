// 안전교육용 지구과학실 장면. 첫 화면(지구과학실 사이트)과 같은 교실을 같은 시점으로 그리고,
// 학생이 찾아야 할 안전 설비(.spot)를 실제 자리에 둔다.
// 좌표: X 왼쪽 창문 벽 -1 ~ 오른쪽 문 벽 1, Y 바닥 0 ~ 천장 1, Z 뒤 0 ~ 앞 수납장 벽 1
const HZ = -456, FY = 1216, CH = 330, W = 640, K = 0.8;
const TS = 0.62; // 도구·팻말 크기 보정
const sc = Z => 1 / (1 + K * Z);
const P = (X, Y, Z) => { const k = sc(Z); return [640 + X * W * k, HZ + (FY - Y * CH) * k]; };
const f = v => v.toFixed(1);
const pts = a => a.map(p => f(p[0]) + ',' + f(p[1])).join(' ');
const poly = (a, attr) => `<polygon points="${pts(a)}" ${attr}/>`;
// 벽면 위 사각형: 왼벽(X 고정) / 앞벽(Z 고정)
const onX = (X, Z0, Z1, Y0, Y1, attr) => poly([P(X, Y0, Z0), P(X, Y0, Z1), P(X, Y1, Z1), P(X, Y1, Z0)], attr);
const onZ = (Z, X0, X1, Y0, Y1, attr) => poly([P(X0, Y0, Z), P(X1, Y0, Z), P(X1, Y1, Z), P(X0, Y1, Z)], attr);
const onY = (Y, X0, X1, Z0, Z1, attr) => poly([P(X0, Y, Z0), P(X1, Y, Z0), P(X1, Y, Z1), P(X0, Y, Z1)], attr);
// 상자 (보이는 면만): 앞면(Z0), 위, 안쪽 옆면
function box(X0, X1, Y0, Y1, Z0, Z1, c) {
  let s = '';
  // 옆면: 보는 사람(X=0) 쪽 면
  if (X1 < 0) s += poly([P(X1, Y0, Z0), P(X1, Y0, Z1), P(X1, Y1, Z1), P(X1, Y1, Z0)], `fill="${c.side}"`);
  else if (X0 > 0) s += poly([P(X0, Y0, Z0), P(X0, Y0, Z1), P(X0, Y1, Z1), P(X0, Y1, Z0)], `fill="${c.side}"`);
  if (Y1 < FY / CH) s += onY(Y1, X0, X1, Z0, Z1, `fill="${c.top}"`);
  s += onZ(Z0, X0, X1, Y0, Y1, `fill="${c.front}"`);
  return s;
}


// 의자: 책상 옆(X 방향)에 앉아 책상을 바라본다. side=-1 이면 책상 왼쪽에 앉음 → 등받이는 왼쪽
function chair(x, z, side) {
  const c = { front: '#2b3a67', top: '#3b4c80', side: '#22305a' };
  const bx = side < 0 ? x - 0.035 : x + 0.027;
  return box(x - 0.035, x + 0.035, 0.14, 0.16, z - 0.022, z + 0.022, c)
    + box(bx, bx + 0.008, 0.16, 0.3, z - 0.022, z + 0.022, { front: '#1f2a4d', top: '#3b4c80', side: '#33447a' });
}


function room() {
  let s = '';
  // 천장·벽·바닥
  s += onX(-1, 0, 1, 0, 1, 'fill="#ecebe6"');
  s += onX(1, 0, 1, 0, 1, 'fill="#efeff0"');
  s += onZ(1, -1, 1, 0, 1, 'fill="#f3f2ee"');
  s += onY(0, -1, 1, 0, 1, 'fill="#c9cbce"');
  // 바닥 타일 줄
  for (let x = -1; x <= 1.001; x += 0.2) s += `<line x1="${f(P(x, 0, 0)[0])}" y1="${f(P(x, 0, 0)[1])}" x2="${f(P(x, 0, 1)[0])}" y2="${f(P(x, 0, 1)[1])}" stroke="#bfc2c6" stroke-width="1"/>`;
  for (let z = 0; z <= 1.001; z += 0.1) s += `<line x1="${f(P(-1, 0, z)[0])}" y1="${f(P(-1, 0, z)[1])}" x2="${f(P(1, 0, z)[0])}" y2="${f(P(1, 0, z)[1])}" stroke="#bfc2c6" stroke-width="1"/>`;
  // 잘라 낸 벽 윗면 (인형의 집처럼 위에서 내려다봄)
  s += onY(1, -1.04, -1, 0.0, 1.04, 'fill="#9aa0a7"') + onY(1, 1, 1.04, 0.0, 1.04, 'fill="#9aa0a7"') + onY(1, -1.04, 1.04, 1, 1.04, 'fill="#9aa0a7"');
  // 걸레받이
  s += onX(-1, 0, 1, 0, 0.03, 'fill="#9aa0a7"') + onX(1, 0, 1, 0, 0.03, 'fill="#9aa0a7"') + onZ(1, -1, 1, 0, 0.03, 'fill="#9aa0a7"');

  // ===== 앞벽: 흰 유리 수납장과 천체사진 게시 =====
  s += onZ(0.999, -1, 1, 0, 0.3, 'fill="#f6f7f8" stroke="#d9dce1" stroke-width="2"');
  s += onZ(0.999, -1, 1, 0.34, 0.86, 'fill="#eef1f3" stroke="#d9dce1" stroke-width="2"');
  for (let x = -1; x < 0.999; x += 0.125) {
    s += onZ(0.998, x + 0.008, x + 0.117, 0.36, 0.84, 'fill="#e2ebee" stroke="#c9d1d6" stroke-width="1.5"');
    s += onZ(0.998, x + 0.008, x + 0.117, 0.02, 0.28, 'fill="#f9fafb" stroke="#d9dce1" stroke-width="1.5"');
    s += onZ(0.997, x + 0.055, x + 0.07, 0.13, 0.17, 'fill="#aab1ba"');
  }
  // 유리 너머 선반
  for (const y of [0.52, 0.68]) s += onZ(0.9975, -1, 1, y, y + 0.012, 'fill="#cfd8dc"');
  // 천체사진 게시판 (유리장 가운데)
  s += onZ(0.996, -0.42, 0.42, 0.5, 0.8, 'fill="#fff" stroke="#c9ced6" stroke-width="2"');
  const photos = ['#0d1530', '#1c2440', '#3a1d1d', '#101010', '#1d2b4a', '#7a2a12', '#0b0f1a', '#2a3550', '#161a26', '#8a3a1a', '#0f1a30', '#24304a', '#121a2c', '#5a2614'];
  let pi = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) {
    const x0 = -0.4 + c * 0.115, y0 = 0.52 + r * 0.092;
    s += onZ(0.995, x0, x0 + 0.1, y0, y0 + 0.075, `fill="${photos[pi++ % photos.length]}"`);
  }
  // 제목 현판
  s += onZ(0.995, -0.3, 0.3, 0.88, 0.98, 'fill="#283b8f"');
  const [sx, sy] = P(0, 0.93, 1), k1 = sc(1);
  s += `<text x="${f(sx)}" y="${f(sy + 7)}" text-anchor="middle" font-size="${f(30 * k1 * 1.0)}" font-weight="800" fill="#fff">용산고 지구과학실</text>`;
  // 앞문 (오른쪽 앞)
  s += onX(0.999, 0.8, 0.94, 0, 0.72, 'fill="#c9a77d" stroke="#8e6a43" stroke-width="2"');
  s += onX(0.998, 0.82, 0.92, 0.42, 0.64, 'fill="#cfe4ea"');
  // 뒷문
  s += onX(0.999, 0.06, 0.2, 0, 0.72, 'fill="#c9a77d" stroke="#8e6a43" stroke-width="2"');
  s += onX(0.998, 0.08, 0.18, 0.42, 0.64, 'fill="#cfe4ea"');

  // ===== 왼벽: 나무틀 창문, 표본 액자 =====
  for (const [z0, z1] of [[0.02, 0.26], [0.32, 0.56], [0.62, 0.86]]) {
    s += onX(-0.999, z0, z1, 0.36, 0.92, 'fill="#a5672f"');
    const zm = (z0 + z1) / 2;
    for (const [a, b] of [[z0 + 0.012, zm - 0.006], [zm + 0.006, z1 - 0.012]]) {
      s += onX(-0.998, a, b, 0.39, 0.62, 'fill="#7fc0b8"');
      s += onX(-0.998, a, b, 0.66, 0.89, 'fill="#9fd3cb"');
    }
    s += onX(-0.997, z0, z1, 0.625, 0.655, 'fill="#a5672f"');
  }
  // 창가 실험대
  s += box(-1, -0.86, 0, 0.3, 0.02, 0.96, { front: '#e9ecef', top: '#fbfcfd', side: '#dfe3e7' });
  for (const [z0, z1] of [[0.27, 0.31], [0.57, 0.61]]) s += onX(-0.998, z0, z1, 0.36, 0.92, 'fill="#d9d6cd"');
  // 빨간 암석·화석 표본 액자 (창가 실험대 위에 세워 둠)
  for (const [z0, z1] of [[0.06, 0.15], [0.16, 0.25]]) {
    s += onX(-0.96, z0, z1, 0.3, 0.62, 'fill="#7a5a3a"');
    s += onX(-0.959, z0 + 0.004, z1 - 0.004, 0.32, 0.6, 'fill="#b3242c"');
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      const zz = z0 + 0.012 + a * 0.019, yy = 0.35 + b * 0.065;
      s += onX(-0.958, zz, zz + 0.011, yy, yy + 0.035, `fill="${['#d8c3a5', '#bfa98a', '#e5dccb', '#a39486'][(a + b) % 4]}"`);
    }
  }
  // ===== 오른벽: 게시판 =====
  s += onX(0.999, 0.34, 0.66, 0.4, 0.78, 'fill="#c9a77d"');
  s += onX(0.998, 0.35, 0.65, 0.42, 0.76, 'fill="#e8e2d0"');
  for (const [z, y, c] of [[0.38, 0.5, '#fff'], [0.46, 0.56, '#ffe9a8'], [0.55, 0.48, '#d7ecff'], [0.42, 0.66, '#ffd9d9'], [0.56, 0.64, '#fff']])
    s += onX(0.997, z, z + 0.06, y, y + 0.08, `fill="${c}"`);
  return s;
}


const SEATS = [[-0.46, 0.76], [0.46, 0.76], [-0.46, 0.53], [0.46, 0.53], [-0.46, 0.3], [0.46, 0.3]];
function table([X, Z], i) {
  const hw = 0.12, hd = 0.085, top = 0.25, k = sc(Z);
  const zs = [hd * 0.66, 0, -hd * 0.66].map(d => Z + d);
  const inner = X < 0 ? 1 : -1;
  const cxOuter = X - inner * (hw + 0.045), cxInner = X + inner * (hw + 0.045);
  let s = '';
  for (const z of zs) s += chair(cxOuter, z, -inner);
  s += box(X - hw, X + hw, 0, top, Z - hd, Z + hd, { front: '#d6dade', top: '#fafbfc', side: '#c3c8ce' });
  s += poly([P(X - 0.002, top, Z - hd), P(X + 0.002, top, Z - hd), P(X + 0.002, top, Z + hd), P(X - 0.002, top, Z + hd)], 'fill="#cdd2d8"');
  s += onZ(Z - hd, X - hw, X + hw, top - 0.02, top, 'fill="#eef0f2"');
  for (const z of zs) s += chair(cxInner, z, inner);
  // 모둠 번호 (책상 위)
  const [nx, ny] = P(X, top, Z), g = [5, 6, 3, 4, 1, 2][i];
  s += `<g transform="translate(${f(nx)} ${f(ny)}) scale(${(k * 0.7).toFixed(3)})" opacity=".55"><circle r="22" cy="-4" fill="#283b8f"/><text y="4" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${g}</text></g>`;
  return s;
}

/* ---------- 찾을 안전 설비 ---------- */
// at(X,Y,Z,scale): 화면 위 크기 = 원근 비율 × scale
const at = (X, Y, Z, m, inner) => { const [x, y] = P(X, Y, Z); return `<g transform="translate(${f(x)} ${f(y)}) scale(${(sc(Z) * m).toFixed(3)})">${inner}</g>`; };
const spot = (id, inner) => `<g class="spot" data-id="${id}" tabindex="-1">${inner}</g>`;

// 벽에 붙은 것 (교실 벽 다음, 책상보다 먼저)
function wallSpots() {
  let s = '';
  // 비상구: 앞문·뒷문 + 녹색 비상구 표지
  let ex = '';
  for (const [z0, z1] of [[0.8, 0.94], [0.06, 0.2]]) {
    ex += onX(0.997, z0, z1, 0, 0.72, 'fill="#c9a77d" stroke="#8e6a43" stroke-width="2"');
    ex += onX(0.996, z0 + 0.02, z1 - 0.02, 0.42, 0.64, 'fill="#cfe4ea"');
    ex += onX(0.996, z1 - 0.03, z1 - 0.018, 0.3, 0.36, 'fill="#8e6a43"');
    ex += onX(0.996, z0 + 0.01, z1 - 0.01, 0.76, 0.84, 'fill="#1f9d55"');
    ex += onX(0.995, z0 + 0.02, z0 + 0.05, 0.775, 0.825, 'fill="#fff"');
  }
  s += spot('exit', ex);
  // 구급함: 뒷문과 게시판 사이 벽
  s += spot('firstaid', onX(0.997, 0.24, 0.31, 0.44, 0.58, 'fill="#fff" stroke="#c9ced6" stroke-width="2"')
    + onX(0.996, 0.268, 0.282, 0.46, 0.56, 'fill="#d23c3c"') + onX(0.996, 0.25, 0.3, 0.495, 0.525, 'fill="#d23c3c"'));
  // 안전 수칙 게시물: 게시판 가운데의 큰 포스터
  s += spot('rules', onX(0.996, 0.43, 0.53, 0.43, 0.75, 'fill="#fff" stroke="#d23c3c" stroke-width="3"')
    + onX(0.995, 0.435, 0.525, 0.68, 0.74, 'fill="#d23c3c"')
    + [0.62, 0.58, 0.54, 0.5, 0.46].map(y => onX(0.995, 0.445, 0.515, y, y + 0.015, 'fill="#9aa3ae"')).join(''));
  // 보호장비함: 앞쪽 유리 수납장 오른쪽 칸 (실험복·보안경이 보인다)
  let pp = onZ(0.994, 0.5, 0.74, 0.36, 0.84, 'fill="#e2ebee" stroke="#c9d1d6" stroke-width="1.5"');
  for (const x of [0.52, 0.575, 0.63]) pp += onZ(0.993, x, x + 0.045, 0.56, 0.8, 'fill="#fff" stroke="#b9c0c9" stroke-width="1.5"');
  for (const x of [0.685]) pp += onZ(0.993, x, x + 0.045, 0.66, 0.8, 'fill="#bfe6f0" stroke="#2f3640" stroke-width="1.5"');
  pp += onZ(0.993, 0.52, 0.72, 0.4, 0.5, 'fill="#4aa3df"');
  pp += onZ(0.992, 0.54, 0.7, 0.85, 0.9, 'fill="#ffd34d"');
  s += spot('ppe', pp);
  // 눈세척기: 창가 실험대 개수대 위 + 녹색 표지 (창 사이 기둥)
  let ew = onX(-0.997, 0.57, 0.61, 0.4, 0.52, 'fill="#1f9d55"') + onX(-0.996, 0.578, 0.602, 0.43, 0.49, 'fill="#fff"');
  ew += onY(0.302, -0.985, -0.88, 0.5, 0.62, 'fill="#aeb6bf" stroke="#8a939d" stroke-width="1.5"');
  ew += at(-0.94, 0.3, 0.565, 0.9, `<rect x="-5" y="-70" width="10" height="70" fill="#1f9d55"/><rect x="-34" y="-78" width="68" height="10" rx="5" fill="#1f9d55"/><circle cx="-30" cy="-82" r="9" fill="#ffd34d" stroke="#1f9d55" stroke-width="3"/><circle cx="30" cy="-82" r="9" fill="#ffd34d" stroke="#1f9d55" stroke-width="3"/>`);
  s += spot('eyewash', ew);
  return s;
}

// 바닥에 놓인 것: [Z, svg] (책상과 함께 먼 것부터 그린다)
function floorSpots() {
  return [
    [0.72, spot('extinguisher', at(0.93, 0, 0.72, 0.72, `
      <rect x="-22" y="-120" width="44" height="120" rx="14" fill="#d23c3c" stroke="#8f1f1a" stroke-width="3"/>
      <rect x="-12" y="-138" width="24" height="20" fill="#2f3640"/><circle cx="-6" cy="-146" r="8" fill="#fff" stroke="#2f3640" stroke-width="3"/><path d="M-10 -146 L-2 -150" stroke="#1f9d55" stroke-width="3"/>
      <path d="M12 -132 Q40 -128 34 -96" stroke="#2f3640" stroke-width="6" fill="none"/>
      <rect x="-16" y="-84" width="32" height="34" fill="#fff" opacity=".9"/><text x="0" y="-61" text-anchor="middle" font-size="13" font-weight="700" fill="#d23c3c">소화기</text>`))],
    [0.92, spot('sand', at(-0.78, 0, 0.92, 0.85, `
      <path d="M-34 -64 L34 -64 L28 0 L-28 0 Z" fill="#d23c3c" stroke="#8f1f1a" stroke-width="3"/>
      <ellipse cx="0" cy="-64" rx="34" ry="9" fill="#d9b46a" stroke="#8f1f1a" stroke-width="3"/>
      <path d="M-30 -66 Q0 -110 30 -66" stroke="#2f3640" stroke-width="4" fill="none"/>
      <text x="0" y="-26" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">모래</text>`))],
    [0.38, spot('glassbin', at(-0.79, 0, 0.38, 0.7, `
      <rect x="-40" y="-70" width="80" height="70" rx="4" fill="#ffd34d" stroke="#8a5a12" stroke-width="3"/>
      <rect x="-44" y="-78" width="88" height="12" rx="3" fill="#e0b52a" stroke="#8a5a12" stroke-width="3"/>
      <path d="M-14 -50 L-4 -30 L-18 -18 M8 -54 L2 -36 L16 -24" stroke="#2f3640" stroke-width="3" fill="none"/>
      <text x="0" y="-6" text-anchor="middle" font-size="13" font-weight="800" fill="#2f3640">깨진 유리</text>`))],
  ];
}

// 찾은 설비 위에 다는 표시
export const PIN = {
  exit: [1, 0.86, 0.87], firstaid: [1, 0.62, 0.275], rules: [1, 0.79, 0.48], ppe: [0.62, 0.88, 0.99],
  eyewash: [-0.94, 0.64, 0.57], extinguisher: [0.93, 0.56, 0.72], sand: [-0.78, 0.33, 0.92], glassbin: [-0.79, 0.3, 0.38],
};
export function pinXY(id) { const [X, Y, Z] = PIN[id]; return P(X, Y, Z); }

export function roomSVG() {
  let s = `<svg id="roomSvg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="지구과학실">
  <defs><filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#ffd34d" flood-opacity="1"/></filter></defs>`;
  s += room() + wallSpots();
  const items = [...SEATS.map((p, i) => [p[1], table(p, i)]), ...floorSpots()].sort((a, b) => b[0] - a[0]);
  for (const [, svg] of items) s += svg;
  return s + '<g id="pins"></g></svg>';
}
