/* ──────────────────────────────────────────────────────────────
   Solution 페이지 모션
   디자인(index.html 안에 인라인된 SVG)은 건드리지 않고,
   요소마다 시작 시각만 붙여 준다. 타이밍은 전부 이 파일에서 고친다.
   ────────────────────────────────────────────────────────────── */

const stage = document.getElementById('stage');
const info  = document.getElementById('info');

function fit(){
  const s = Math.min(window.innerWidth/1920, (window.innerHeight-70)/1080, 1);
  stage.style.transform = `scale(${s})`;
  stage.style.margin = `${(1080*s-1080)/2}px ${(1920*s-1920)/2}px`;
}
addEventListener('resize', fit);

/* ──────────────────────────────────────────────────────────────
   타이밍 — 전부 이 두 값의 배수로만 움직인다.
   그래서 네 영역의 리듬이 서로 어긋나지 않는다.
   ────────────────────────────────────────────────────────────── */
const STEP = 85;   // 행과 행 사이 (위 → 아래)
const COL  = 40;   // 같은 행 안에서 (좌 → 우)

/* ──────────────────────────────────────────────────────────────
   영역별 배치표

   Solution 타이틀 · 카드 프레임 · 카드 하단 글(제목/본문)은
   목록에 없다 = 처음부터 고정 노출. 이미지 영역 안쪽만 움직인다.

   rows[] : 위에서 아래로 한 행씩. 행 안의 항목은 좌 → 우 순서.
            [a,b,c] 로 묶으면 그 셋은 한 덩어리로 같이 뜬다 (칩 = 상자+라벨).
   wipes  : 글자가 한 덩어리 path 로 묶인 블록.
            [index, 시작행, 줄수] — 줄 간격도 STEP 과 같아서 행 리듬에 맞는다.
   grow   : 좌측 기준으로 자라는 막대.
   rise   : 아래서 위로 떠오르며 노출 (기본보다 이동 거리가 길다).
   index  : SVG 최상위 자식의 문서 순서.
   ────────────────────────────────────────────────────────────── */
const AREAS = [

  /* ── 카드 1 · 디자인 규칙의 시스템화 ───────────────────────
     좌측 모듈이 한 줄씩 깔리는 동안, 우측 터미널도 같은 간격으로
     위에서부터 한 줄씩 찍힌다. */
  { base: 150,
    rows: [
      [28],                              // Components
      [[8,9], [10,11]],                  // 칩 (상자+라벨을 한 덩어리로)
      [[12,13], [14,15]],
      [[16,17], [18,19]],
      [21],                              // ColorTokens
      [22,23,24,25,26,27],               // 스와치
    ],
    wipes: [[20, 0, 7]],                 // 터미널 7줄 — 0행부터 7 STEP 동안
  },

  /* ── 카드 2 · 반복 업무 자동화 ─────────────────────────────
     프롬프트가 뜨고, 그 아래 3개 행이 같은 간격으로 하나씩.
     제목 · 중간점 · "완료" · 하위 줄 · 소요시간이 전부 같은 박자에 붙는다. */
  { base: 300,
    rows: [
      [43, 44, 45, 35],                  // 윈도 닷 → claude — figma-mcp
      [46, 47, [48,49]],                 // 프롬프트 바 → 텍스트 → 전송
      [50, 42],                          // 1행 : 중간점 · 완료
      [51, 41],                          // 2행
      [52, 39, 40],                      // 3행 : 중간점 · 1m 12s · 완료
    ],
    wipes: [
      [36, 2, 3],                        // 행 제목 3줄 — 2행부터 한 STEP 씩
      [38, 3, 2],                        // 하위 줄 2개 — 3행부터
      [37, 3, 2],
    ],
  },

  /* ── 카드 3 · 입력값의 실시간 시스템 검증 ──────────────────
     주소창 → 입력이 아래서 떠오르고 → 슬롯 경계가 그려진 뒤
     → 막대가 좌측에서 자라며 그 경계를 넘는다 */
  { base: 450,
    rows: [
      [60, 61, 62, 63, 64],              // 윈도 닷 → 주소 바 → 주소
      [65, 69],                          // input / preview 라벨
      [[70,71,72], 78],                  // 입력 1 (아래서 위로) · 미리보기 프레임
      [83, 84],                          // 슬롯 경계 (막대보다 먼저)
      [80, 82],
      [67, 66, 81],                      // 카운터 1 · 경계를 넘는 막대
      [79],
      [[75,76,77]],                      // 입력 2 (아래서 위로)
      [74, 73],                          // 카운터 2
      [68],                              // 캡션
    ],
    grow: [80, 82, 81, 79],
    rise: [70, 71, 72, 75, 76, 77],      // 좌측 입력 바 2개
  },

  /* ── 카드 4 · 사용자 중심의 작업 환경 ──────────────────────
     실제 화면 캡처 한 장이라 순서를 만들 수가 없다.
     통으로 페이드하면 그동안 흰 구멍이 남아서, 화면은 고정해 두고
     커서만 살려 둔다 (= 이미 돌아가고 있는 실제 화면). */
];

/* 루프 2개 — [클래스, index, 시작(ms)] */
const LOOPS = [
  ['m-float', 4,  0],      // 카드4 · 커서 (처음부터)
  ['m-pulse', 81, 1900],   // 카드3 · 경계를 넘는 막대
];

const SVGNS = 'http://www.w3.org/2000/svg';

/* transform 속성을 가진 요소는 <g> 로 감싼다.
   CSS transform 은 SVG 의 transform 속성과 같은 프로퍼티라서,
   그냥 걸면 translate(544 55) 같은 원래 배치가 지워진다. */
function wrapIfTransformed(el){
  if (!el.hasAttribute('transform')) return el;
  return wrap(el);
}
function wrap(el){
  const g = document.createElementNS(SVGNS, 'g');
  el.parentNode.insertBefore(g, el);
  g.appendChild(el);
  return g;
}

/* 글자가 한 덩어리 path 인 블록은 클립을 위에서부터 내려 줄 단위로 찍는다 */
function makeWipe(svg, el, id){
  const b = el.getBBox();
  const defs = svg.querySelector('defs') || svg.insertBefore(
    document.createElementNS(SVGNS,'defs'), svg.firstChild);
  const cp = document.createElementNS(SVGNS,'clipPath');
  cp.id = id;
  const r = document.createElementNS(SVGNS,'rect');
  r.setAttribute('x', b.x - 2);       r.setAttribute('y', b.y - 2);
  r.setAttribute('width', b.width+4); r.setAttribute('height', b.height+4);
  cp.appendChild(r); defs.appendChild(cp);
  el.setAttribute('clip-path', `url(#${id})`);
  return r;
}

let total = 0;

function apply(svg){
  const kids = [...svg.children].filter(n => n.tagName !== 'defs');
  let wipeN = 0;
  total = 0;

  const set = (target, cls, delay) => {
    target.classList.add(cls);
    target.style.setProperty('--d', delay + 'ms');
  };

  AREAS.forEach(area => {
    const grow = area.grow || [];
    const rise = area.rise || [];
    const pick = i => grow.includes(i) ? 'm-growx' : rise.includes(i) ? 'm-rise' : 'm-up';

    area.rows.forEach((row, r) => {
      row.forEach((unit, u) => {
        const delay = area.base + r * STEP + u * COL;
        (Array.isArray(unit) ? unit : [unit]).forEach(i => {
          const el = kids[i];
          if (!el) return;
          set(wrapIfTransformed(el), pick(i), delay);
          total = Math.max(total, delay + 550);
        });
      });
    });

    (area.wipes || []).forEach(([i, row, lines]) => {
      const el = kids[i];
      if (!el) return;
      const delay = area.base + row * STEP;
      const clip = makeWipe(svg, el, `wipe${wipeN++}`);
      el.classList.add('m-keep');                 // 대기 중 숨기기용
      set(clip, 'm-wipe', delay);
      clip.style.setProperty('--w', (lines * STEP) + 'ms');
      clip.style.setProperty('--n', lines);
      total = Math.max(total, delay + lines * STEP);
    });
  });

  /* 루프는 반드시 새 <g> 에 건다.
     한 요소에 등장 클래스와 루프 클래스를 같이 붙이면
     나중에 선언된 쪽이 animation 을 통째로 덮어써서
     등장이 사라지고 처음부터 보이게 된다. */
  LOOPS.forEach(([cls, i, delay]) => {
    const el = kids[i];
    if (el) set(wrap(el), cls, delay);
  });

  info.textContent = `전체 ${(total/1000).toFixed(1)}s · ${STEP}ms 간격 · 루프 2`;
}

function rate(){ return document.getElementById('slow').checked ? 0.4 : 1; }

function play(){
  stage.classList.add('idle');
  void stage.offsetWidth;                         // 리플로우 강제 → 처음부터 다시

  /* 백그라운드 탭에서는 requestAnimationFrame 이 돌지 않는다.
     rAF 에만 기대면 그 상태로 열렸을 때 화면이 영영 비어 있으므로
     타이머를 같이 걸고, 먼저 오는 쪽이 시작시킨다. */
  let started = false;
  const go = () => {
    if (started) return;
    started = true;
    stage.classList.remove('idle');
    const r = rate();
    if (r !== 1) setTimeout(() =>
      document.getAnimations().forEach(a => a.updatePlaybackRate(r)), 0);
  };
  requestAnimationFrame(go);
  setTimeout(go, 50);
}

/* SVG 는 index.html 안에 인라인돼 있다 (fetch 를 쓰면 file:// 로 못 연다) */
const svg = stage.querySelector('svg');
svg.setAttribute('width','1920');
svg.setAttribute('height','1080');
apply(svg);
fit();
play();

document.getElementById('replay').onclick = () => {
  stage.classList.remove('still');
  document.getElementById('toggle').textContent = '모션 끄기';
  play();
};
document.getElementById('toggle').onclick = (e) => {
  stage.classList.remove('idle');
  const off = stage.classList.toggle('still');
  e.target.textContent = off ? '모션 켜기' : '모션 끄기';
  if (!off) play();
};
document.getElementById('slow').onchange = () => play();
