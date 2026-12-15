// 컬리 블랙위크 배너에서 텍스트만 지우고 보라 그라디언트를 복원한다.
// 텍스트 영역을 구멍으로 두고 라플라스(조화) 확산으로 채운다 → 경계와 이음새 없이 이어진다.
import sharp from "sharp";

const SRC = process.argv[2];
const OUT = process.argv[3];

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width,
  H = info.height;

// 지울 영역(텍스트 박스). 원본 1900x370 기준.
const boxes = [{ x0: 450, y0: 40, x1: 905, y1: 369 }];

const known = new Uint8Array(W * H).fill(1);
for (const b of boxes)
  for (let y = b.y0; y <= b.y1 && y < H; y++)
    for (let x = b.x0; x <= b.x1 && x < W; x++) known[y * W + x] = 0;

const buf = new Float64Array(W * H * 3);
for (let i = 0; i < W * H; i++)
  for (let c = 0; c < 3; c++) buf[i * 3 + c] = data[i * 3 + c];

// --- 초기값: 각 행에서 구멍 좌우 경계값 선형 보간 (가로 그라디언트 가정)
for (const b of boxes) {
  for (let y = Math.max(0, b.y0); y <= Math.min(H - 1, b.y1); y++) {
    const xl = b.x0 - 1,
      xr = Math.min(W - 1, b.x1 + 1);
    for (let x = b.x0; x <= b.x1 && x < W; x++) {
      const t = (x - xl) / (xr - xl);
      for (let c = 0; c < 3; c++) {
        const l = xl >= 0 ? buf[(y * W + xl) * 3 + c] : buf[(y * W + xr) * 3 + c];
        const r = buf[(y * W + xr) * 3 + c];
        buf[(y * W + x) * 3 + c] = l * (1 - t) + r * t;
      }
    }
  }
}

// --- 라플라스 확산 (Gauss-Seidel, over-relaxation)
const OMEGA = 1.92;
for (let it = 0; it < 1500; it++) {
  for (const b of boxes) {
    for (let y = Math.max(1, b.y0); y <= Math.min(H - 2, b.y1); y++) {
      for (let x = Math.max(1, b.x0); x <= Math.min(W - 2, b.x1); x++) {
        const i = y * W + x;
        if (known[i]) continue;
        for (let c = 0; c < 3; c++) {
          const avg =
            (buf[(i - 1) * 3 + c] + buf[(i + 1) * 3 + c] + buf[(i - W) * 3 + c] + buf[(i + W) * 3 + c]) / 4;
          buf[i * 3 + c] += OMEGA * (avg - buf[i * 3 + c]);
        }
      }
    }
    // 하단 가장자리 행(y = H-1)은 바로 위 행을 복사
    if (b.y1 >= H - 1) {
      for (let x = b.x0; x <= b.x1 && x < W; x++) {
        const i = (H - 1) * W + x;
        for (let c = 0; c < 3; c++) buf[i * 3 + c] = buf[(i - W) * 3 + c];
      }
    }
  }
}

const out = Buffer.alloc(W * H * 3);
for (let i = 0; i < W * H * 3; i++) out[i] = Math.max(0, Math.min(255, Math.round(buf[i])));

await sharp(out, { raw: { width: W, height: H, channels: 3 } })
  .png({ compressionLevel: 9 })
  .toFile(OUT);

console.log("wrote", OUT, W + "x" + H);
