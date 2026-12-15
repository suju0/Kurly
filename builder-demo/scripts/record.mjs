/**
 * 컬리 모듈러 배너 빌더 — 사용자 시연 영상 녹화
 *
 * 올리브영 banner-builder-demo.mp4 와 같은 구성:
 *   빌더 목록 → 빌더 진입 → 지면·사이즈 → 레이아웃 → 콘텐츠 입력 →
 *   이미지 업로드 → 색상 → 모듈 토글 → 생성 + 다운로드
 *
 * 카메라(줌/팬)는 #root 에 CSS transform 으로 걸고, 커서는 그 안에 두어 같이 확대된다.
 * 캡처는 CDP Page.startScreencast → jpeg 시퀀스 → ffmpeg concat.
 */
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const URL_BASE = "http://127.0.0.1:5199/";
const IMG = process.env.DEMO_IMG || path.join(HERE, "img", "kurly-banner-clean.png");
const FRAMES = process.env.FRAME_DIR || path.join(HERE, "frames");
const CURSOR_STYLE = process.env.CURSOR_STYLE || "C";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

fs.rmSync(FRAMES, { recursive: true, force: true });
fs.mkdirSync(FRAMES, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: [
    "--window-size=1920,1080",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--font-render-hinting=none",
    "--disable-lcd-text",
    "--enable-font-antialiasing",
  ],
  defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
const client = await page.target().createCDPSession();
await client.send("Page.setDownloadBehavior", {
  behavior: "allow",
  downloadPath: path.join(HERE, "dl"),
});

await page.goto(URL_BASE + "#/", { waitUntil: "networkidle0" });
await sleep(900);

// ────────────────────────────── 카메라 + 커서 주입
await page.evaluate((style) => {
  const root = document.getElementById("root");
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
  document.body.style.background = "#fff";
  root.style.width = "1920px";
  root.style.height = "1080px";
  root.style.transformOrigin = "0 0";

  // 맞춤법 빨간 밑줄 제거 — 새로 그려지는 입력에도 계속 적용
  const noSpell = (scope) =>
    scope.querySelectorAll?.("input,textarea").forEach((e) => e.setAttribute("spellcheck", "false"));
  document.documentElement.setAttribute("spellcheck", "false");
  noSpell(document);
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1) noSpell(n), noSpell(document);
  }).observe(document.body, { childList: true, subtree: true });

  window.__cam = { s: 1, tx: 0, ty: 0 };
  window.__applyCam = (s, tx, ty) => {
    window.__cam = { s, tx, ty };
    root.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
  };

  window.__camTo = (s, cx, cy, dur) =>
    new Promise((resolve) => {
      const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
      const tx = clamp(960 - cx * s, 1920 - 1920 * s, 0);
      const ty = clamp(540 - cy * s, 1080 - 1080 * s, 0);
      const from = { ...window.__cam };
      if (dur <= 0) {
        window.__applyCam(s, tx, ty);
        return resolve();
      }
      const t0 = performance.now();
      const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const e = ease(p);
        window.__applyCam(
          from.s + (s - from.s) * e,
          from.tx + (tx - from.tx) * e,
          from.ty + (ty - from.ty) * e,
        );
        if (p < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });

  // ── 커서
  const wrap = document.createElement("div");
  wrap.id = "__cursor";
  wrap.style.cssText =
    "position:absolute;left:960px;top:540px;width:0;height:0;z-index:2147483647;pointer-events:none;transition:left 55ms linear, top 55ms linear";
  // 어떤 배경에서도 읽히도록 흰 링 + 어두운 헤어라인 2겹으로 두른다
  const RING = "box-shadow:0 0 0 1.2px rgba(0,0,0,.40), inset 0 0 0 1.2px rgba(0,0,0,.34)";
  const presets = {
    A: `<div id="__ring" style="position:absolute;left:-15px;top:-15px;width:30px;height:30px;border-radius:50%;border:1.8px solid rgba(255,255,255,.96);box-sizing:border-box;${RING};transition:transform 170ms cubic-bezier(.22,.61,.36,1)"></div>
        <div id="__dot" style="position:absolute;left:-5px;top:-5px;width:10px;height:10px;border-radius:50%;background:rgba(16,16,20,.9);border:1.6px solid rgba(255,255,255,.96);box-sizing:border-box;transition:transform 120ms ease"></div>`,
    B: `<div id="__dot" style="position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;background:rgba(18,18,22,.34);border:1.8px solid rgba(255,255,255,.95);box-sizing:border-box;${RING};transition:transform 120ms ease"></div>`,
    C: `<div id="__ripple" style="position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;border:2.2px solid rgba(255,255,255,.96);box-sizing:border-box;${RING};opacity:0;transform:scale(1)"></div>
        <div id="__dot" style="position:absolute;left:-8px;top:-8px;width:16px;height:16px;border-radius:50%;background:rgba(16,16,20,.88);border:2px solid rgba(255,255,255,.96);box-sizing:border-box;transition:transform 120ms ease"></div>`,
  };
  wrap.innerHTML = presets[style] || presets.C;
  document.getElementById("root").appendChild(wrap);

  const ring = () => document.getElementById("__ring");
  const dot = () => document.getElementById("__dot");

  let ringX = 960,
    ringY = 540;
  window.__setCursor = (lx, ly) => {
    wrap.style.left = lx + "px";
    wrap.style.top = ly + "px";
    const r = ring();
    if (r) {
      ringX += (lx - ringX) * 0.26;
      ringY += (ly - ringY) * 0.26;
      r.style.transform = `translate(${ringX - lx}px, ${ringY - ly}px)`;
    }
  };

  window.addEventListener(
    "mousemove",
    (e) => {
      const { s, tx, ty } = window.__cam;
      window.__setCursor((e.clientX - tx) / s, (e.clientY - ty) / s);
    },
    true,
  );
  window.addEventListener(
    "mousedown",
    () => {
      const d = dot();
      if (d) d.style.transform = "scale(.66)";
      const rp = document.getElementById("__ripple");
      if (rp) {
        rp.style.transition = "none";
        rp.style.transform = "scale(1)";
        rp.style.opacity = ".7";
        requestAnimationFrame(() => {
          rp.style.transition = "transform 480ms cubic-bezier(.22,.61,.36,1), opacity 480ms ease-out";
          rp.style.transform = "scale(2.5)";
          rp.style.opacity = "0";
        });
      }
      const r = ring();
      if (r) r.style.borderWidth = "3px";
    },
    true,
  );
  window.addEventListener(
    "mouseup",
    () => {
      const d = dot();
      if (d) d.style.transform = "scale(1)";
      const r = ring();
      if (r) r.style.borderWidth = "1.6px";
    },
    true,
  );
}, CURSOR_STYLE);

// ────────────────────────────── 조작 헬퍼
let mx = 960,
  my = 540;
await page.mouse.move(mx, my);

async function moveTo(x, y, dur = 620) {
  const sx = mx,
    sy = my;
  const t0 = Date.now();
  for (;;) {
    const p = Math.min(1, (Date.now() - t0) / dur);
    const e = easeInOut(p);
    await page.mouse.move(sx + (x - sx) * e, sy + (y - sy) * e);
    if (p >= 1) break;
    await sleep(14);
  }
  mx = x;
  my = y;
}

const cam = (s, cx, cy, dur = 900) => page.evaluate((a) => window.__camTo(...a), [s, cx, cy, dur]);

async function rectOf(sel, nth = 0) {
  return page.evaluate(
    ([s, n]) => {
      const el = document.querySelectorAll(s)[n];
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    },
    [sel, nth],
  );
}

async function rectByText(sel, text, mode = "includes") {
  return page.evaluate(
    ([s, txt, m]) => {
      const el = [...document.querySelectorAll(s)].find((e) => {
        const t = (e.textContent || "").replace(/\s+/g, " ").trim();
        return m === "exact" ? t === txt : m === "starts" ? t.startsWith(txt) : t.includes(txt);
      });
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    },
    [sel, text, mode],
  );
}

async function clickRect(r, { hold = 150, pre = 620 } = {}) {
  await moveTo(r.x + r.w / 2, r.y + r.h / 2, pre);
  await sleep(hold);
  await page.mouse.down();
  await sleep(70);
  await page.mouse.up();
}

async function clickText(sel, text, opt = {}) {
  const r = await rectByText(sel, text, opt.mode);
  if (!r) throw new Error("not found: " + sel + " / " + text);
  await clickRect(r, opt);
}

async function scrollAsideTo(sel, text, dur = 520) {
  await page.evaluate(
    ([s, t, d]) => {
      const aside = document.querySelector("aside");
      const el = t
        ? [...document.querySelectorAll(s)].find((e) => (e.textContent || "").includes(t))
        : document.querySelector(s);
      if (!el || !aside) return;
      const target = Math.max(
        0,
        Math.min(
          aside.scrollHeight - aside.clientHeight,
          aside.scrollTop + el.getBoundingClientRect().top - aside.getBoundingClientRect().top - 150,
        ),
      );
      const from = aside.scrollTop;
      const t0 = performance.now();
      const ease = (p) => 1 - Math.pow(1 - p, 3);
      const step = (now) => {
        const p = Math.min(1, (now - t0) / d);
        aside.scrollTop = from + (target - from) * ease(p);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    [sel, text, dur],
  );
  await sleep(dur + 120);
}

async function typeInto(r, value, { clear = true, delay = 62 } = {}) {
  await clickRect(r, { pre: 560 });
  if (clear) {
    await page.keyboard.down("Control");
    await page.keyboard.press("KeyA");
    await page.keyboard.up("Control");
    await sleep(120);
  }
  await page.keyboard.type(value, { delay });
}

// ────────────────────────────── 캡처 시작
const frames = [];
let n = 0;
client.on("Page.screencastFrame", async ({ data, sessionId, metadata }) => {
  const f = path.join(FRAMES, `f${String(++n).padStart(5, "0")}.jpg`);
  fs.writeFileSync(f, Buffer.from(data, "base64"));
  frames.push({ file: f, t: metadata.timestamp });
  try {
    await client.send("Page.screencastFrameAck", { sessionId });
  } catch {}
});

async function startCast() {
  await client.send("Page.startScreencast", {
    format: "jpeg",
    quality: 94,
    maxWidth: 1920,
    maxHeight: 1080,
    everyNthFrame: 1,
  });
}

// 정지 구간에도 프레임이 흐르도록 1px 짜리 보이지 않는 하트비트를 돌린다
await page.evaluate(() => {
  const hb = document.createElement("div");
  hb.style.cssText = "position:absolute;left:0;top:0;width:1px;height:1px;opacity:.01;z-index:0";
  document.getElementById("root").appendChild(hb);
  let v = 0;
  setInterval(() => {
    v = 1 - v;
    hb.style.background = v ? "#fefefe" : "#fdfdfd";
  }, 33);
});

await startCast();
const T0 = Date.now();
const mark = (s) => console.log(`  ${((Date.now() - T0) / 1000).toFixed(1)}s  ${s}`);

// ═════════════ 1. 빌더 목록
await sleep(900);
mark("홈");
await cam(1.2, 760, 420, 800);
await sleep(260);
const card = await rectOf('[aria-label="모듈러 배너 빌더 열기"]');
await moveTo(card.x + 70, card.y + card.h / 2, 700);
await sleep(420);
await clickRect(card, { pre: 360, hold: 230 });
await sleep(950);
mark("빌더 진입");

// ═════════════ 2. 전체 조망 → 지면 · 사이즈
await cam(1, 960, 540, 700);
await sleep(750);
await cam(1.5, 1756, 290, 850);
await sleep(280);
await clickText("aside button", "앱", { pre: 620, hold: 190, mode: "exact" });
await sleep(950);
await clickText("aside button", "웹", { pre: 480, hold: 180, mode: "exact" });
await sleep(700);
await clickText("aside button", "PC 풀배너", { pre: 540, hold: 180, mode: "starts" });
await sleep(700);
mark("지면·사이즈");

// ═════════════ 3. 레이아웃 템플릿
await scrollAsideTo("section", "레이아웃 템플릿", 430);
await cam(1.45, 1756, 520, 750);
await sleep(240);
await clickText("aside button", "▤와이드 에디토리얼", { pre: 680, hold: 210, mode: "starts" });
await sleep(850);
mark("레이아웃");

await cam(1.04, 820, 450, 850);
await sleep(850);

// ═════════════ 4. 콘텐츠 입력
await scrollAsideTo("section", "콘텐츠 입력", 430);
await cam(1.3, 1756, 540, 850);
await sleep(240);

const TYPE = { delay: 46 };
await typeInto(await rectOf('input[placeholder="컬리와 함께하는"]'), "선착순 2만원 쿠폰부터", TYPE);
await sleep(420);
mark("타이틀 윗줄");

await typeInto(await rectOf('input[placeholder="9월의 결제 혜택"]'), "990원딜까지 오픈!", TYPE);
await sleep(420);
mark("메인 타이틀");

await typeInto(await rectOf("textarea"), "블랙위크 타임어택 매일 보기", TYPE);
await sleep(500);
mark("서브 카피");

await cam(1.06, 800, 460, 800);
await sleep(950);

await cam(1.3, 1756, 540, 750);
await scrollAsideTo("label", "기간", 400);
await sleep(160);
await typeInto(await rectOf('input[placeholder="09.01 - 09.07"]'), "11.02 - 11.09", TYPE);
await sleep(600);
mark("기간");

// ═════════════ 5. 이미지 업로드
await scrollAsideTo("section", "배경", 430);
await cam(1.35, 1756, 560, 800);
await sleep(260);
const drop = await rectByText("aside button", "이미지를 드래그하거나");
await moveTo(drop.x + drop.w / 2, drop.y + drop.h / 2, 660);
await sleep(380);
const [chooser] = await Promise.all([
  page.waitForFileChooser(),
  (async () => {
    await page.mouse.down();
    await sleep(70);
    await page.mouse.up();
  })(),
]);
await chooser.accept([IMG]);
await sleep(1800);
mark("이미지 업로드");

await cam(1.02, 800, 470, 900);
await sleep(1250);

// ═════════════ 6. 색상
await scrollAsideTo('input[aria-label="서브 텍스트 HEX"]', null, 430);
await cam(1.4, 1756, 520, 800);
await sleep(240);
const rHex = await rectOf('input[aria-label="서브 텍스트 HEX"]');
if (rHex) {
  await clickRect(rHex, { pre: 600, hold: 150 });
  await sleep(180);
  await page.keyboard.down("Control");
  await page.keyboard.press("KeyA");
  await page.keyboard.up("Control");
  await sleep(150);
  await page.keyboard.type("FFFFFF", { delay: 68 });
  await page.keyboard.press("Enter");
  await sleep(750);
}
mark("색상");

// ═════════════ 7. 모듈 표시 — 할인 뱃지를 켜 보고 다시 끈다
await scrollAsideTo("section", "모듈 표시", 430);
await cam(1.4, 1756, 640, 800);
await sleep(260);

const toggleRect = (t) =>
  page.evaluate((name) => {
    const el = [...document.querySelectorAll("aside label")].find(
      (e) => (e.textContent || "").trim() === name,
    );
    if (!el) return null;
    const sw = el.firstElementChild.getBoundingClientRect();
    return { x: sw.x, y: sw.y, w: sw.width, h: sw.height };
  }, "할인 뱃지");

let tg = await toggleRect();
if (tg) {
  await clickRect(tg, { pre: 600, hold: 200 });
  await sleep(1250);
  tg = await toggleRect();
  await clickRect(tg, { pre: 380, hold: 400 });
  await sleep(700);
}
mark("모듈 토글");

await cam(1.02, 800, 470, 850);
await sleep(1150);

// ═════════════ 8. 생성 + 다운로드
await cam(1.2, 1500, 170, 750);
await sleep(240);
await clickText("header button", "생성 + 다운로드", { pre: 720, hold: 280, mode: "exact" });
await sleep(380);
await cam(1, 960, 540, 700);
await sleep(2800);
mark("생성");

await cam(1.04, 800, 460, 850);
await sleep(1700);
await cam(1, 960, 540, 800);
await sleep(1300);
mark("끝");

await client.send("Page.stopScreencast");
await sleep(300);
await browser.close();

// ────────────────────────────── concat 목록
const list = frames
  .map((f, i) => {
    const next = frames[i + 1];
    const d = next ? Math.max(0.012, next.t - f.t) : 0.3;
    return `file '${f.file.replace(/\\/g, "/")}'\nduration ${d.toFixed(4)}`;
  })
  .join("\n");
fs.writeFileSync(
  path.join(HERE, "concat.txt"),
  list + `\nfile '${frames.at(-1).file.replace(/\\/g, "/")}'\n`,
);
console.log("frames:", frames.length, "span:", (frames.at(-1).t - frames[0].t).toFixed(1) + "s");
