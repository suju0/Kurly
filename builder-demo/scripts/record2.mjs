/**
 * 컬리 모듈러 배너 빌더 — 사용자 시연 영상 (앱 홈 메인 배너)
 *
 * 레퍼런스
 *  - 커서: 반투명 원 하나. 클릭은 살짝 눌리는 스케일만. 링/리플 없음.
 *  - 움직임: 커서는 거의 제자리. 다음 대상을 패널 스크롤로 커서 앞까지 끌어온다.
 *  - 화면 모션: 카메라가 천천히, 드물게, 길게 움직인다.
 *
 * 캡처: CDP Page.startScreencast → jpeg 시퀀스 → ffmpeg concat
 */
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = process.env.DEMO_URL || "http://localhost:5174/";
const IMG = process.env.DEMO_IMG || path.join(HERE, "img", "kurly-app-banner-clean.png");
const FRAMES = process.env.FRAME_DIR || path.join(HERE, "frames");
const CURSOR_PX = Number(process.env.CURSOR_PX || 42);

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
  ],
  defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
const client = await page.target().createCDPSession();
await client.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: path.join(HERE, "dl") });

await page.goto(BASE + "#/", { waitUntil: "networkidle0" });
await sleep(1200);

// ────────────────────────────── 카메라 + 커서
await page.evaluate((cur) => {
  const root = document.getElementById("root");
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
  document.body.style.background = "#fff";
  root.style.width = "1920px";
  root.style.height = "1080px";
  root.style.transformOrigin = "0 0";

  const noSpell = (s) =>
    s.querySelectorAll?.("input,textarea").forEach((e) => e.setAttribute("spellcheck", "false"));
  document.documentElement.setAttribute("spellcheck", "false");
  noSpell(document);
  new MutationObserver(() => noSpell(document)).observe(document.body, {
    childList: true,
    subtree: true,
  });

  window.__cam = { s: 1, tx: 0, ty: 0 };
  window.__mouse = { x: 960, y: 540 };
  const apply = (s, tx, ty) => {
    window.__cam = { s, tx, ty };
    root.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
    // 카메라가 움직여도 커서는 화면상 같은 자리에 머문다 (실제 마우스 좌표 기준)
    window.__syncCursor?.();
  };
  window.__camTo = (s, cx, cy, dur) =>
    new Promise((resolve) => {
      const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
      const tx = clamp(960 - cx * s, 1920 - 1920 * s, 0);
      const ty = clamp(540 - cy * s, 1080 - 1080 * s, 0);
      const from = { ...window.__cam };
      if (dur <= 0) {
        apply(s, tx, ty);
        return resolve();
      }
      const t0 = performance.now();
      const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const e = ease(p);
        apply(
          from.s + (s - from.s) * e,
          from.tx + (tx - from.tx) * e,
          from.ty + (ty - from.ty) * e,
        );
        if (p < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });

  // 커서 — 반투명 원 하나
  const wrap = document.createElement("div");
  wrap.id = "__cursor";
  wrap.style.cssText =
    "position:absolute;left:960px;top:540px;width:0;height:0;z-index:2147483647;pointer-events:none;transition:left 70ms linear, top 70ms linear";
  wrap.innerHTML = `<div id="__dot" style="position:absolute;left:${-cur / 2}px;top:${-cur / 2}px;
    width:${cur}px;height:${cur}px;border-radius:50%;box-sizing:border-box;
    background:rgba(20,20,26,.30);border:1.6px solid rgba(255,255,255,.90);
    transition:transform 130ms cubic-bezier(.22,.61,.36,1), background 130ms ease"></div>`;
  root.appendChild(wrap);

  window.__syncCursor = () => {
    const { s, tx, ty } = window.__cam;
    const m = window.__mouse;
    wrap.style.left = (m.x - tx) / s + "px";
    wrap.style.top = (m.y - ty) / s + "px";
  };
  window.addEventListener(
    "mousemove",
    (e) => {
      window.__mouse = { x: e.clientX, y: e.clientY };
      window.__syncCursor();
    },
    true,
  );
  const dot = () => document.getElementById("__dot");
  window.addEventListener(
    "mousedown",
    () => {
      const d = dot();
      if (d) {
        d.style.transform = "scale(.78)";
        d.style.background = "rgba(20,20,26,.46)";
      }
    },
    true,
  );
  window.addEventListener(
    "mouseup",
    () => {
      const d = dot();
      if (d) {
        d.style.transform = "scale(1)";
        d.style.background = "rgba(20,20,26,.30)";
      }
    },
    true,
  );
}, CURSOR_PX);

// ────────────────────────────── 조작 헬퍼
let mx = 1740,
  my = 520;
await page.mouse.move(mx, my);

async function moveTo(x, y, dur) {
  const dist = Math.hypot(x - mx, y - my);
  if (dist < 1.5) return;
  const d = dur ?? Math.max(240, Math.min(760, 240 + dist * 0.75));
  const sx = mx,
    sy = my;
  const t0 = Date.now();
  for (;;) {
    const p = Math.min(1, (Date.now() - t0) / d);
    const e = easeInOut(p);
    await page.mouse.move(sx + (x - sx) * e, sy + (y - sy) * e);
    if (p >= 1) break;
    await sleep(14);
  }
  mx = x;
  my = y;
}

const cam = (s, cx, cy, dur = 1050) => page.evaluate((a) => window.__camTo(...a), [s, cx, cy, dur]);

const find = (sel, text, mode = "includes") =>
  page.evaluate(
    ([s, txt, m]) => {
      const el = [...document.querySelectorAll(s)].find((e) => {
        if (!txt) return true;
        const t = (e.textContent || "").replace(/\s+/g, " ").trim();
        return m === "exact" ? t === txt : m === "starts" ? t.startsWith(txt) : t.includes(txt);
      });
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    },
    [sel, text, mode],
  );

async function clickAt(r, { hold = 170, dur } = {}) {
  await moveTo(r.x + r.w / 2, r.y + r.h / 2, dur);
  await sleep(hold);
  await page.mouse.down();
  await sleep(90);
  await page.mouse.up();
}

/** 다음 대상이 커서 높이로 오도록 패널만 스크롤한다 — 커서는 거의 안 움직인다 */
async function bring(sel, text, mode = "includes", dur = 600) {
  const ok = await page.evaluate(
    ([s, txt, m, targetY, d]) => {
      const aside = document.querySelector("aside");
      const el = [...document.querySelectorAll(s)].find((e) => {
        if (!txt) return true;
        const t = (e.textContent || "").replace(/\s+/g, " ").trim();
        return m === "exact" ? t === txt : m === "starts" ? t.startsWith(txt) : t.includes(txt);
      });
      if (!el || !aside) return false;
      const r = el.getBoundingClientRect();
      const { s: sc } = window.__cam;
      const delta = (r.y + r.height / 2 - targetY) / sc;
      const from = aside.scrollTop;
      const to = Math.max(0, Math.min(aside.scrollHeight - aside.clientHeight, from + delta));
      const t0 = performance.now();
      const ease = (p) => 1 - Math.pow(1 - p, 3);
      const step = (now) => {
        const p = Math.min(1, (now - t0) / d);
        aside.scrollTop = from + (to - from) * ease(p);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      return true;
    },
    [sel, text, mode, my, dur],
  );
  await sleep(dur + 140);
  return ok;
}

async function typeInto(sel, text, value, { delay = 48, enterLines = false } = {}) {
  const r = await find(sel, text);
  await clickAt(r, { hold: 150 });
  await page.keyboard.down("Control");
  await page.keyboard.press("KeyA");
  await page.keyboard.up("Control");
  await sleep(140);
  if (enterLines) {
    const lines = value.split("\n");
    for (let i = 0; i < lines.length; i++) {
      if (i) {
        await page.keyboard.press("Enter");
        await sleep(160);
      }
      await page.keyboard.type(lines[i], { delay });
    }
  } else {
    await page.keyboard.type(value, { delay });
  }
}

// ────────────────────────────── 캡처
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

await client.send("Page.startScreencast", {
  format: "jpeg",
  quality: 94,
  maxWidth: 1920,
  maxHeight: 1080,
  everyNthFrame: 1,
});
const T0 = Date.now();
const mark = (s) => console.log(`  ${((Date.now() - T0) / 1000).toFixed(1)}s  ${s}`);

// 카메라 자리는 둘뿐 — 패널을 볼 때와 결과를 볼 때
const PANEL = [1.45, 1744, 420];
const STAGE = [1.0, 790, 455];

// ═════════════ 1. 빌더 목록 → 진입
const card = await find('[aria-label="모듈러 배너 빌더 열기"]', null);
mx = card.x + card.w * 0.8;
my = card.y + card.h + 120;
await page.mouse.move(mx, my);
await sleep(1200);
await cam(1.16, 820, 390, 1000);
await sleep(450);
const cardNow = await find('[aria-label="모듈러 배너 빌더 열기"]', null);
await clickAt({ x: cardNow.x + cardNow.w * 0.72, y: cardNow.y, w: 60, h: cardNow.h }, { hold: 330 });
await sleep(1200);
mark("빌더 진입");

// ═════════════ 2. 지면 → 앱 · 앱 홈 메인
await cam(1, 960, 540, 900);
await sleep(1250);
await cam(...PANEL, 1150);
await sleep(480);

await clickAt(await find("aside button", "앱", "exact"), { hold: 280 });
await sleep(1050);
await clickAt(await find("aside button", "앱 홈 메인", "starts"), { hold: 240 });
await sleep(1000);
mark("지면 · 사이즈");

// 이후로는 커서를 패널 가운데에 두고, 대상을 스크롤로 끌어온다
await moveTo(1690, 470, 520);
await sleep(260);

// ═════════════ 3. 레이아웃
await bring("aside button", "◧앱 홈 메인 배너", "starts");
await clickAt(await find("aside button", "◧앱 홈 메인 배너", "starts"), { hold: 260 });
await sleep(1050);
mark("레이아웃");

await cam(...STAGE, 1150);
await sleep(1350);

// ═════════════ 4. 콘텐츠 입력
await cam(...PANEL, 1100);
await sleep(380);

await bring("aside textarea", null);
await typeInto("aside textarea", null, "선착순 2만원 쿠폰부터\n990원딜까지 오픈!", { enterLines: true });
await sleep(650);
mark("메인 타이틀");

await bring("aside textarea[placeholder='혜택 설명 문구']", null, "includes", 560);
await typeInto("aside textarea[placeholder='혜택 설명 문구']", null, "블랙위크 타임어택 매일 보기");
await sleep(700);
mark("서브 타이틀");

await bring("aside input[placeholder='09.01 - 09.07']", null, "includes", 560);
await typeInto("aside input[placeholder='09.01 - 09.07']", null, "11.02 - 11.09");
await sleep(850);
mark("기간");

await cam(...STAGE, 1150);
await sleep(1500);

// ═════════════ 5. 이미지 업로드
await cam(...PANEL, 1100);
await sleep(380);
await bring("aside button", "이미지를 드래그하거나");
const drop = await find("aside button", "이미지를 드래그하거나");
await moveTo(drop.x + drop.w / 2, drop.y + drop.h / 2);
await sleep(460);
const [chooser] = await Promise.all([
  page.waitForFileChooser(),
  (async () => {
    await page.mouse.down();
    await sleep(90);
    await page.mouse.up();
  })(),
]);
await chooser.accept([IMG]);
await sleep(2100);
mark("이미지 업로드");

await cam(...STAGE, 1200);
await sleep(1800);

// ═════════════ 6. 서브 텍스트 색상
await cam(...PANEL, 1100);
await sleep(380);
await bring("aside input[aria-label='서브 텍스트 HEX']", null);
await clickAt(await find("aside input[aria-label='서브 텍스트 HEX']", null), { hold: 180 });
await page.keyboard.down("Control");
await page.keyboard.press("KeyA");
await page.keyboard.up("Control");
await sleep(170);
await page.keyboard.type("FFFFFF", { delay: 72 });
await page.keyboard.press("Enter");
await sleep(950);
mark("색상");

await cam(...STAGE, 1150);
await sleep(1400);

// ═════════════ 7. 생성 + 다운로드
await cam(1.16, 1460, 210, 1000);
await sleep(380);
await clickAt(await find("header button", "생성 + 다운로드", "exact"), { hold: 340 });
await sleep(450);
await cam(1, 960, 540, 900);
await sleep(3000);
mark("생성");

await cam(1.02, 790, 450, 1050);
await sleep(2100);
await cam(1, 960, 540, 950);
await sleep(1500);
mark("끝");

await client.send("Page.stopScreencast");
await sleep(300);
await browser.close();

const list = frames
  .map((f, i) => {
    const next = frames[i + 1];
    const d = next ? Math.max(0.012, next.t - f.t) : 0.3;
    return `file '${f.file.replace(/\\/g, "/")}'\nduration ${d.toFixed(4)}`;
  })
  .join("\n");
fs.writeFileSync(path.join(HERE, "concat.txt"), list + `\nfile '${frames.at(-1).file.replace(/\\/g, "/")}'\n`);
console.log("frames:", frames.length, "span:", (frames.at(-1).t - frames[0].t).toFixed(1) + "s");
