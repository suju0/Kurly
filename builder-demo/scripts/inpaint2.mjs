/**
 * 컬리 앱 홈 메인 배너에서 카피 · 기간 · 캐러셀 UI(일시정지 · 전체보기)를 지운다.
 * 사각 마스크 + 밝기 임계 마스크를 섞어 쓰고, 라플라스 확산으로 배경을 복원한다.
 */
import sharp from "sharp";

const SRC = process.argv[2];
const OUT = process.argv[3];

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width,
  H = info.height;
const lum = (i) => 0.299 * data[i * 3] + 0.587 * data[i * 3 + 1] + 0.114 * data[i * 3 + 2];

// 924 x 690 크롭 기준 좌표
const RECTS = [
  { x0: 35, y0: 41, x1: 665, y1: 316 }, // 메인 카피 3줄
  { x0: 0, y0: 0, x1: 150, y1: 9 }, // 탭 인디케이터 잔상
  { x0: 32, y0: 596, x1: 248, y1: 658 }, // 기간
];
// 캐러셀 UI — 아주 어둡거나(알약 배경) 아주 밝은(글자·아이콘) 픽셀만 집는다
const THRESH = [{ x0: 515, y0: 593, x1: W - 1, y1: 684, dark: 48, bright: 124 }];

const mask = new Uint8Array(W * H); // 1 = 복원 대상
for (const r of RECTS)
  for (let y = r.y0; y <= r.y1 && y < H; y++)
    for (let x = r.x0; x <= r.x1 && x < W; x++) mask[y * W + x] = 1;
for (const t of THRESH)
  for (let y = t.y0; y <= t.y1 && y < H; y++)
    for (let x = t.x0; x <= t.x1 && x < W; x++) {
      const l = lum(y * W + x);
      if (l < t.dark || l > t.bright) mask[y * W + x] = 1;
    }

// 임계 마스크만 팽창 (사각 마스크는 이미 넉넉하다)
const R = 5;
const grown = Uint8Array.from(mask);
for (const t of THRESH)
  for (let y = t.y0; y <= t.y1 && y < H; y++)
    for (let x = t.x0; x <= t.x1 && x < W; x++) {
      if (!mask[y * W + x]) continue;
      for (let dy = -R; dy <= R; dy++)
        for (let dx = -R; dx <= R; dx++) {
          if (dx * dx + dy * dy > R * R) continue;
          const yy = y + dy,
            xx = x + dx;
          if (yy < 0 || yy >= H || xx < 0 || xx >= W) continue;
          if (yy < t.y0 - R || yy > t.y1 + R) continue;
          grown[yy * W + xx] = 1;
        }
    }

const buf = new Float64Array(W * H * 3);
for (let i = 0; i < W * H * 3; i++) buf[i] = data[i];

// 초기값: 같은 행에서 좌우 가장 가까운 known 픽셀 선형 보간
for (let y = 0; y < H; y++) {
  let x = 0;
  while (x < W) {
    if (!grown[y * W + x]) {
      x++;
      continue;
    }
    let e = x;
    while (e < W && grown[y * W + e]) e++;
    const li = x - 1,
      ri = e;
    for (let k = x; k < e; k++) {
      const t = (k - li) / (ri - li);
      for (let c = 0; c < 3; c++) {
        const L = li >= 0 ? buf[(y * W + li) * 3 + c] : buf[(y * W + Math.min(ri, W - 1)) * 3 + c];
        const Rv = ri < W ? buf[(y * W + ri) * 3 + c] : L;
        buf[(y * W + k) * 3 + c] = L * (1 - t) + Rv * t;
      }
    }
    x = e;
  }
}

// 라플라스 확산
const ys = [],
  xs = [];
for (let y = 1; y < H - 1; y++)
  for (let x = 1; x < W - 1; x++)
    if (grown[y * W + x]) {
      ys.push(y);
      xs.push(x);
    }
const OMEGA = 1.93;
for (let it = 0; it < 2000; it++) {
  for (let k = 0; k < ys.length; k++) {
    const i = ys[k] * W + xs[k];
    for (let c = 0; c < 3; c++) {
      const avg =
        (buf[(i - 1) * 3 + c] + buf[(i + 1) * 3 + c] + buf[(i - W) * 3 + c] + buf[(i + W) * 3 + c]) / 4;
      buf[i * 3 + c] += OMEGA * (avg - buf[i * 3 + c]);
    }
  }
}
// 가장자리 픽셀은 안쪽 이웃 복사
for (let y = 0; y < H; y++)
  for (const x of [0, W - 1]) {
    const i = y * W + x;
    if (!grown[i]) continue;
    const j = x === 0 ? i + 1 : i - 1;
    for (let c = 0; c < 3; c++) buf[i * 3 + c] = buf[j * 3 + c];
  }
for (const y of [0, H - 1])
  for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (!grown[i]) continue;
    const j = y === 0 ? i + W : i - W;
    for (let c = 0; c < 3; c++) buf[i * 3 + c] = buf[j * 3 + c];
  }

const out = Buffer.alloc(W * H * 3);
for (let i = 0; i < W * H * 3; i++) out[i] = Math.max(0, Math.min(255, Math.round(buf[i])));

await sharp(out, { raw: { width: W, height: H, channels: 3 } })
  .resize(1125, 840, { fit: "fill", kernel: "lanczos3" })
  .png({ compressionLevel: 9 })
  .toFile(OUT);

console.log("wrote", OUT, "from", W + "x" + H, "→ 1125x840");
