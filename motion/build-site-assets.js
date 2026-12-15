/* page.svg 를 카드 4장으로 잘라, 각각 모션이 들어간 독립 SVG 로 내보낸다.
   출력은 Suju 사이트의 assets/ 로 바로 들어간다.

   방식은 사이트에 이미 있는 assets/project-2-palette-1-motion.svg 와 같다 —
   SVG 안에 <style> 로 키프레임을 넣고 <img> 로 부른다.
   <img> 는 스크롤 트리거를 걸 수 없어서, 긴 주기로 반복시킨다.

   실행: node build-site-assets.js
*/
const fs = require('fs');
const path = require('path');

const SRC  = path.join(__dirname, 'page.svg');
const OUT  = 'C:/Users/user/Desktop/Suju/assets';

/* ── 타이밍 ─────────────────────────────────────────────── */
const STEP   = 85;      // 행 ↔ 행
const COL    = 40;      // 행 안에서 좌 → 우
const CYCLE  = 12000;   // 한 바퀴
const HOLD   = 95.2;    // 여기까지 유지 (%)
const FADE   = 98.4;    // 여기서 사라짐 (%)
const pct    = ms => +(ms / (CYCLE / 100)).toFixed(3);

const DUR = { up: 450, rise: 550, grow: 500 };
const EASE = {
  up:   'ease',
  rise: 'cubic-bezier(.22,.61,.36,1)',
  grow: 'ease-out',
};

/* ── 카드별 구성 ────────────────────────────────────────────
   idx  : page.svg 최상위 자식의 문서 순서
   view : 잘라낼 영역 (카드 619×467 + 선 두께 1)
   rows / wipes / grow / rise / loops 는 motion.js 와 같은 표
   ──────────────────────────────────────────────────────── */
const CARDS = [
  { name: 'project-1-solution-1',
    view: [543, 54, 621, 469],
    idx:  [5,6,7,29,30,31,32,95, 28,8,9,10,11,12,13,14,15,16,17,18,19,21,22,23,24,25,26,27,20],
    defs: ['filter1_d_41_5172'],
    base: 150,
    rows: [ [28], [[8,9],[10,11]], [[12,13],[14,15]], [[16,17],[18,19]], [21], [22,23,24,25,26,27] ],
    wipes:[ { i:20, row:0, lines:7, box:[871,85,245,202] } ],
  },

  { name: 'project-1-solution-2',
    view: [1190, 54, 621, 469],
    idx:  [33,34,53,54,55,56,57, 43,44,45,35,46,47,48,49,50,42,51,41,52,39,40,36,38,37],
    defs: [],
    base: 300,
    rows: [ [43,44,45,35], [46,47,[48,49]], [50,42], [51,41], [52,39,40] ],
    wipes:[ { i:36, row:2, lines:3, box:[1233,198,184,104] },
            { i:38, row:3, lines:2, box:[1246,259,213,68]  },
            { i:37, row:3, lines:2, box:[1233,260,7,67]    } ],
  },

  { name: 'project-1-solution-3',
    view: [543, 542, 621, 469],
    idx:  [58,59,85,86,87,88, 60,61,62,63,64,65,69,70,71,72,78,83,84,80,82,67,66,81,79,75,76,77,74,73,68],
    defs: [],
    base: 450,
    rows: [ [60,61,62,63,64], [65,69], [[70,71,72],78], [83,84], [80,82],
            [67,66,81], [79], [[75,76,77]], [74,73], [68] ],
    grow: [80,82,81,79],
    rise: [70,71,72,75,76,77],
    loops:[ { i:81, kind:'pulse' } ],
  },

  /* 카드 4 는 실제 화면 캡처 한 장이라 순서를 만들 수 없다.
     화면은 고정해 두고 커서만 살려 둔다. */
  { name: 'project-1-solution-4',
    view: [1190, 542, 621, 469],
    idx:  [89,90,91,92,93,94,4],
    defs: ['filter0_d_41_5172', 'clip0_41_5172', 'pattern2_41_5172', 'image2_41_5172'],
    base: 0,
    rows: [],
    loops:[ { i:4, kind:'float' } ],
  },
];

/* ── page.svg 쪼개기 ────────────────────────────────────── */
const src = fs.readFileSync(SRC, 'utf8');
const lines = src.split('\n');
const open  = lines.findIndex(l => l.trim().startsWith('<svg'));
const close = lines.findIndex(l => l.trim() === '</svg>');

function splitTopLevel(arr){
  const out = []; let buf = []; let depth = 0;
  for (const ln of arr){
    const t = ln.trim();
    if (!t) continue;
    buf.push(ln);
    const isClose = t.startsWith('</');
    if (!isClose && t.startsWith('<') && !t.endsWith('/>')) depth++;
    if (isClose) depth--;
    if (depth === 0){ out.push(buf.join('\n')); buf = []; }
  }
  return out;
}

const top  = splitTopLevel(lines.slice(open + 1, close));
const defsChunk = top.find(c => c.trim().startsWith('<defs'));
const kids = top.filter(c => !c.trim().startsWith('<defs'));

const defsInner = defsChunk.split('\n').slice(1, -1);
const defsById = {};
for (const d of splitTopLevel(defsInner)){
  const m = d.match(/id="([^"]+)"/);
  if (m) defsById[m[1]] = d;
}

/* ── 조각 도구 ──────────────────────────────────────────── */
const addClass = (chunk, cls) =>
  chunk.replace(/^(\s*<[a-zA-Z][a-zA-Z0-9]*)/, `$1 class="${cls}"`);
const wrapG = (chunk, cls) => `<g class="${cls}">\n${chunk}\n</g>`;

/* 한 바퀴 안에서 "늦게 떠서 오래 머물다 같이 사라지는" 모양 */
function frames(type, delay){
  const p0 = pct(delay), p1 = pct(delay + DUR[type]);
  const from = type === 'rise' ? 'opacity:0;transform:translateY(20px)'
             : type === 'grow' ? 'opacity:1;transform:scaleX(0)'
             :                   'opacity:0;transform:translateY(8px)';
  const to   = type === 'grow' ? 'opacity:1;transform:scaleX(1)'
             :                   'opacity:1;transform:none';
  const gone = type === 'grow' ? 'opacity:0;transform:scaleX(1)'
             :                   'opacity:0;transform:none';
  const head = p0 === 0 ? '0%' : `0%,${p0}%`;
  return `${head}{${from}} ${p1}%,${HOLD}%{${to}} ${FADE}%{${gone}} 100%{${from}}`;
}

/* ── 카드 하나 만들기 ───────────────────────────────────── */
function buildCard(card){
  const css   = [];
  const klass = {};                                   // 전역 index → 클래스명
  let n = 0;
  const named = (type, delay) => {
    const key = `${type}:${delay}`;
    if (!klass[key]){
      const name = `k${n++}`;
      klass[key] = name;
      css.push(`.${name}{animation-name:${name};animation-timing-function:${EASE[type]}}`);
      css.push(`@keyframes ${name}{${frames(type, delay)}}`);
    }
    return klass[key];
  };

  const cls = {};                                     // index → 붙일 클래스
  const grow = card.grow || [], rise = card.rise || [];

  (card.rows || []).forEach((row, r) => {
    row.forEach((unit, u) => {
      const delay = card.base + r * STEP + u * COL;
      (Array.isArray(unit) ? unit : [unit]).forEach(i => {
        const type = grow.includes(i) ? 'grow' : rise.includes(i) ? 'rise' : 'up';
        cls[i] = named(type, delay);
      });
    });
  });

  /* 와이프 — 클립 사각형을 위에서 아래로 계단식으로 내린다 */
  const extraDefs = [];
  (card.wipes || []).forEach((w, wi) => {
    const id = `wipe${wi}`;
    const [x, y, ww, hh] = w.box;
    extraDefs.push(
      `<clipPath id="${id}"><rect class="w${wi}" x="${x-2}" y="${y-2}" width="${ww+4}" height="${hh+4}"/></clipPath>`);
    const d0 = card.base + w.row * STEP;
    const p0 = pct(d0), p1 = pct(d0 + w.lines * STEP);
    css.push(`.w${wi}{animation-name:w${wi};transform-origin:top left}`);
    css.push(`@keyframes w${wi}{${p0 === 0 ? '0%' : `0%,${p0}%`}{transform:scaleY(0);animation-timing-function:steps(${w.lines},jump-start)}`
           + ` ${p1}%,${FADE}%{transform:scaleY(1);animation-timing-function:linear} 100%{transform:scaleY(0)}}`);
    /* 클립은 안 보이므로, 사라지는 건 글자 쪽에 따로 건다 */
    cls[w.i] = `f${wi}`;
    css.push(`.f${wi}{animation-name:f${wi}}`);
    css.push(`@keyframes f${wi}{0%,${HOLD}%{opacity:1} ${FADE}%,100%{opacity:0}}`);
  });

  /* 루프 — 등장 애니메이션과 겹치지 않도록 바깥 <g> 에 건다 */
  const loopCls = {};
  (card.loops || []).forEach(l => {
    loopCls[l.i] = l.kind === 'pulse' ? 'lp' : 'lf';
  });
  if (Object.values(loopCls).includes('lp'))
    css.push(`.lp{animation:pulse 1.6s ease-in-out infinite;transform-origin:left center}`,
             `@keyframes pulse{0%,100%{transform:translateX(0);opacity:.75} 50%{transform:translateX(3px);opacity:1}}`);
  if (Object.values(loopCls).includes('lf'))
    css.push(`.lf{animation:floaty 1.8s ease-in-out infinite}`,
             `@keyframes floaty{0%,100%{transform:translateY(0);opacity:.75} 50%{transform:translateY(-3px);opacity:1}}`);

  /* 본문 조립 — 원래 문서 순서를 지킨다.
     카드 테두리(idx 첫 항목)는 빼 두었다가 맨 위에 다시 올린다. */
  const frameIdx = card.idx[0];
  const body = card.idx.filter(i => i !== frameIdx).sort((a, b) => a - b).map(i => {
    let chunk = kids[i];
    const wipe = (card.wipes || []).find(w => w.i === i);
    if (wipe) chunk = chunk.replace(/^(\s*<[a-zA-Z][a-zA-Z0-9]*)/,
                                    `$1 clip-path="url(#wipe${(card.wipes).indexOf(wipe)})"`);
    if (cls[i])     chunk = addClass(chunk, cls[i]);
    if (loopCls[i]) chunk = wrapG(chunk, loopCls[i]);
    return chunk;
  }).join('\n');

  const [vx, vy, vw, vh] = card.view;

  /* 카드 라운드 — 사이트 공통값과 같다.
     테두리 선(1px)의 바깥 가장자리가 20 이 되도록 패스는 19.5 로 그린다
     (project-1-to-be.svg 등 다른 에셋의 rx="20" 과 같은 결과).
     내용물을 이 모양으로 잘라 주지 않으면 다크 패널이 모서리 밖으로 삐져나온다. */
  const [fx, fy, fw, fh] = [vx + 0.5, vy + 0.5, 619, 467];
  const RX = 19.5;
  const cardRect = `x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="${RX}"`;

  const defs = [
    ...(card.defs || []).map(id => defsById[id]).filter(Boolean),
    ...extraDefs,
    `<clipPath id="cardclip"><rect ${cardRect}/></clipPath>`,
  ];

  /* SVG 의 style 안은 HTML 과 달리 마크업으로 파싱된다.
     주석에 꺾쇠가 하나만 들어가도 파일 전체가 깨지므로 CDATA 로 감싼다. */
  const style = `<style><![CDATA[
/* 모션 — event.wanted.co.kr/ax_product_design 에서 추출한 타이밍.
   ${CYCLE/1000}s 주기: 좌측 상단부터 ${STEP}ms 간격으로 하나씩 등장 → 유지 → 함께 사라짐 → 반복.
   img 태그로 불러 쓰므로 스크롤 트리거 대신 반복을 쓴다. */
[class]{transform-box:fill-box;transform-origin:center;
        animation-duration:${CYCLE}ms;animation-iteration-count:infinite;animation-fill-mode:both}
${css.join('\n')}
@media (prefers-reduced-motion:reduce){
  [class]{animation:none !important;opacity:1 !important;transform:none !important}
}
]]></style>`;

  return `<svg width="${vw}" height="${vh}" viewBox="${vx} ${vy} ${vw} ${vh}" fill="none" `
       + `xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">\n`
       + style + `\n`
       + `<defs>\n${defs.join('\n')}\n</defs>\n`
       + `<rect ${cardRect} fill="#FFFFFF"/>\n`          // 카드 바탕
       + `<g clip-path="url(#cardclip)">\n${body}\n</g>\n`
       + kids[frameIdx] + `\n`                            // 테두리는 맨 위에
       + `</svg>\n`;
}

for (const card of CARDS){
  const out = buildCard(card);
  fs.writeFileSync(path.join(OUT, card.name + '.svg'), out, 'utf8');
  console.log(`${card.name}.svg  ${(out.length/1024).toFixed(0)}KB`);
}
