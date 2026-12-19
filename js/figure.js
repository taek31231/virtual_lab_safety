// 보호장비 고르기 화면의 학생 그림. 고른 장비가 그대로 입혀진다.
const SKIN = '#f2c9a4', SKIN_D = '#d9a77f';
const GLOVE = { nitrile: ['#5b8def', '#3f6fd1'], cryo: ['#8fa3b8', '#5f7389'], heat: ['#e0762b', '#a8521a'] };

export function figureSVG(wear, wearsGlasses) {
  const w = new Set(wear);
  let s = `<svg viewBox="0 0 240 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="보호장비를 입은 학생">`;
  s += `<ellipse cx="120" cy="404" rx="80" ry="10" fill="#000" opacity=".12"/>`;
  // 다리 (교복 바지)
  s += `<path d="M80 236 L118 236 L116 388 L86 388 Z" fill="#2b3a67"/><path d="M122 236 L160 236 L154 388 L124 388 Z" fill="#2b3a67"/>`;
  // 신발
  if (w.has('sneakers')) {
    s += `<path d="M78 382 L118 382 L120 400 L70 400 Q70 388 78 382 Z" fill="#f6f7f8" stroke="#8a929d" stroke-width="2.5"/><path d="M70 398 L120 398" stroke="#5b636e" stroke-width="4"/>`;
    s += `<path d="M122 382 L162 382 Q170 388 170 400 L120 400 Z" fill="#f6f7f8" stroke="#8a929d" stroke-width="2.5"/><path d="M120 398 L170 398" stroke="#5b636e" stroke-width="4"/>`;
  } else if (w.has('slippers')) {
    s += `<ellipse cx="96" cy="396" rx="26" ry="6" fill="#3d7bd9"/><ellipse cx="144" cy="396" rx="26" ry="6" fill="#3d7bd9"/>`;
    s += `<path d="M84 384 L112 384 L114 394 L78 394 Z" fill="${SKIN}" stroke="${SKIN_D}" stroke-width="2"/><path d="M128 384 L156 384 L162 394 L126 394 Z" fill="${SKIN}" stroke="${SKIN_D}" stroke-width="2"/>`;
    s += `<rect x="82" y="386" width="34" height="7" rx="3" fill="#3d7bd9"/><rect x="126" y="386" width="34" height="7" rx="3" fill="#3d7bd9"/>`;
  } else {
    s += `<path d="M84 382 L116 382 L116 398 L76 398 Q76 388 84 382 Z" fill="#e9eaec" stroke="#b9c0c9" stroke-width="2"/><path d="M124 382 L156 382 Q164 388 164 398 L124 398 Z" fill="#e9eaec" stroke="#b9c0c9" stroke-width="2"/>`;
  }
  // 몸통 (흰 셔츠 + 남색 조끼)
  s += `<path d="M72 128 Q120 112 168 128 L162 244 L78 244 Z" fill="#fff" stroke="#c9ced6" stroke-width="2"/>`;
  s += `<path d="M84 132 L110 132 L120 170 L130 132 L156 132 L158 244 L82 244 Z" fill="#2b3a67"/>`;
  s += `<path d="M112 120 L120 150 L128 120" fill="#fff"/><path d="M117 136 L123 136 L125 176 L120 184 L115 176 Z" fill="#8f1f1a"/>`;
  // 팔·손
  const hands = w.has('nitrile') ? GLOVE.nitrile : w.has('cryo') ? GLOVE.cryo : w.has('heat') ? GLOVE.heat : [SKIN, SKIN_D];
  const thick = w.has('cryo') || w.has('heat') ? 17 : 13;
  s += `<path d="M72 130 Q52 140 50 200 L48 252 L68 252 L72 196 Z" fill="#fff" stroke="#c9ced6" stroke-width="2"/>`;
  s += `<path d="M168 130 Q188 140 190 200 L192 252 L172 252 L168 196 Z" fill="#fff" stroke="#c9ced6" stroke-width="2"/>`;
  // 실험복
  if (w.has('coat')) {
    s += `<path d="M66 126 Q120 108 174 126 L182 330 L58 330 Z" fill="#fbfcfd" stroke="#aab1ba" stroke-width="2.5"/>`;
    s += `<path d="M98 120 L120 196 L142 120" fill="none" stroke="#aab1ba" stroke-width="2.5"/><path d="M120 196 L120 330" stroke="#aab1ba" stroke-width="2"/>`;
    s += `<path d="M98 120 L106 168 L92 150 Z M142 120 L134 168 L148 150 Z" fill="#eef0f2" stroke="#aab1ba" stroke-width="2"/>`;
    s += `<rect x="134" y="210" width="28" height="22" rx="2" fill="none" stroke="#aab1ba" stroke-width="2"/><rect x="76" y="250" width="28" height="22" rx="2" fill="none" stroke="#aab1ba" stroke-width="2"/>`;
    s += `<circle cx="126" cy="214" r="3" fill="#aab1ba"/><circle cx="126" cy="250" r="3" fill="#aab1ba"/><circle cx="126" cy="286" r="3" fill="#aab1ba"/>`;
    s += `<path d="M66 128 Q44 140 42 200 L40 256 L72 256 L76 196 Z" fill="#fbfcfd" stroke="#aab1ba" stroke-width="2.5"/>`;
    s += `<path d="M174 128 Q196 140 198 200 L200 256 L168 256 L164 196 Z" fill="#fbfcfd" stroke="#aab1ba" stroke-width="2.5"/>`;
  }
  s += `<circle cx="58" cy="266" r="${thick}" fill="${hands[0]}" stroke="${hands[1]}" stroke-width="2.5"/><circle cx="182" cy="266" r="${thick}" fill="${hands[0]}" stroke="${hands[1]}" stroke-width="2.5"/>`;
  if (hands[0] !== SKIN) s += `<rect x="${58 - thick}" y="246" width="${thick * 2}" height="10" rx="4" fill="${hands[1]}"/><rect x="${182 - thick}" y="246" width="${thick * 2}" height="10" rx="4" fill="${hands[1]}"/>`;
  // 목·머리
  s += `<rect x="110" y="98" width="20" height="22" fill="${SKIN}"/>`;
  s += `<circle cx="120" cy="66" r="38" fill="${SKIN}"/>`;
  s += `<path d="M82 64 Q80 24 120 24 Q160 24 158 64 Q150 42 120 40 Q92 42 82 64 Z" fill="#2f2a26"/>`;
  s += `<ellipse cx="81" cy="70" rx="5" ry="8" fill="${SKIN}"/><ellipse cx="159" cy="70" rx="5" ry="8" fill="${SKIN}"/>`;
  s += `<circle cx="106" cy="68" r="4" fill="#2f2a26"/><circle cx="134" cy="68" r="4" fill="#2f2a26"/>`;
  if (w.has('mask')) s += `<path d="M96 80 Q120 76 144 80 L142 100 Q120 108 98 100 Z" fill="#f6f7f8" stroke="#aab1ba" stroke-width="2"/><path d="M96 84 L83 74 M144 84 L157 74" stroke="#aab1ba" stroke-width="2"/>`;
  else s += `<path d="M110 88 Q120 95 130 88" stroke="#a0522d" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (wearsGlasses) s += `<rect x="94" y="60" width="24" height="17" rx="6" fill="none" stroke="#2f2a26" stroke-width="2.5"/><rect x="122" y="60" width="24" height="17" rx="6" fill="none" stroke="#2f2a26" stroke-width="2.5"/><path d="M118 66 L122 66 M94 66 L84 64 M146 66 L156 64" stroke="#2f2a26" stroke-width="2.5"/>`;
  if (w.has('goggles')) {
    s += `<path d="M80 62 L84 60 M156 60 L160 62" stroke="#2f3640" stroke-width="7"/><path d="M80 64 Q120 40 160 64" stroke="#2f3640" stroke-width="6" fill="none"/>`;
    s += `<rect x="84" y="52" width="72" height="32" rx="14" fill="#bfe6f0" fill-opacity=".55" stroke="#2f3640" stroke-width="4"/><path d="M120 74 Q120 68 114 68" stroke="#2f3640" stroke-width="0"/>`;
  } else if (w.has('glasses')) {
    s += `<rect x="90" y="56" width="28" height="22" rx="7" fill="#bfe6f0" fill-opacity=".5" stroke="#4a525e" stroke-width="3"/><rect x="122" y="56" width="28" height="22" rx="7" fill="#bfe6f0" fill-opacity=".5" stroke="#4a525e" stroke-width="3"/>`;
    s += `<path d="M118 64 L122 64" stroke="#4a525e" stroke-width="3"/><path d="M90 60 L82 62 L82 72 L90 72 M150 60 L158 62 L158 72 L150 72" fill="#bfe6f0" fill-opacity=".5" stroke="#4a525e" stroke-width="2.5"/>`;
  }
  return s + '</svg>';
}
