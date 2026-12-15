/* page.svg 를 index.html 안에 인라인해서 단일 파일로 만든다.
   fetch 를 쓰면 file:// 로 열었을 때 CORS 로 막혀 빈 화면이 된다.

   같이 하는 일: 화면에 전혀 보이지 않는 PNG 2장을 뺀다.
   3장 모두 카드 4 영역 한 곳에 겹쳐 있고 맨 위 1장만 보인다.
   그중 image0 은 레퍼런스 페이지를 띄운 브라우저 창 캡처(탭·주소창·프로필 포함)라
   공유될 수 있는 파일에 남겨 둘 이유가 없다.

   실행: node build.js
*/
const fs = require('fs');
const path = require('path');

const dir = __dirname;
let svg = fs.readFileSync(path.join(dir, 'page.svg'), 'utf8');
const before = svg.length;

for (const n of [0, 1]) {
  svg = svg.replace(new RegExp(`\\s*<rect[^>]*url\\(#pattern${n}_41_5172\\)[^>]*/>`, 'g'), '');
  svg = svg.replace(new RegExp(`\\s*<pattern id="pattern${n}_41_5172"[\\s\\S]*?</pattern>`, 'g'), '');
  svg = svg.replace(new RegExp(`\\s*<image id="image${n}_41_5172"[^>]*/>`, 'g'), '');
}

for (const id of ['pattern0_41_5172','pattern1_41_5172','image0_41_5172','image1_41_5172']) {
  if (svg.includes(id)) { console.error(`! ${id} 가 아직 남아 있습니다`); process.exit(1); }
}

/* CSS 는 인라인한다. 외부 파일로 두면 MIME 타입을 잘못 주는 서버에서
   크롬이 적용을 거부해 통째로 날아간다 (application/octet-stream 등). */
const css = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Solution — 모션 적용</title>
<style>
${css.trim()}
</style>
</head>
<body>

<!-- 이 파일은 build.js 가 만듭니다. 타이밍은 motion.js, 스타일은 style.css 에서 고치세요. -->
<div id="stage" class="idle">
${svg.trim()}
</div>

<div id="bar">
  <button id="replay">다시 재생</button>
  <button id="toggle" class="ghost">모션 끄기</button>
  <label><input type="checkbox" id="slow"> 0.4×</label>
  <span id="info">—</span>
</div>

<script src="motion.js"></script>
</body>
</html>
`;

fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
console.log(`SVG  ${(before/1024/1024).toFixed(2)}MB → ${(svg.length/1024/1024).toFixed(2)}MB`);
console.log(`index.html ${(html.length/1024/1024).toFixed(2)}MB — 더블클릭으로 열립니다`);
