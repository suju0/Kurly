# 레퍼런스 모션 스펙

출처: https://event.wanted.co.kr/ax_product_design (2026-11-05 추출)
구현: **순수 CSS만** — GSAP / Lottie / framer-motion / video / canvas / GIF 전부 없음.
`@keyframes` 23종 + IntersectionObserver로 클래스 토글하는 방식.

---

## 1. 공통 리빌 (섹션 단위 등장)

모든 섹션 블록에 `.rv` 클래스. 뷰포트 진입 시 JS가 `.is-rv`를 추가.

```css
.rv            { opacity: 0; transform: translateY(16px);
                 transition: opacity .6s cubic-bezier(.22,.61,.36,1),
                             transform .6s cubic-bezier(.22,.61,.36,1); }
.rv.is-rv      { opacity: 1; transform: none; }
```

- 페이지 전체에 `.rv` 70개
- 카드 그리드는 형제 간 **80ms 스태거** (0 / 80 / 160 / 240ms)

---

## 2. 키프레임 라이브러리

### 등장 (1회)

| 이름 | 키프레임 | 흔한 세팅 |
|---|---|---|
| `fadeUp` | `opacity 0→1`, `translateY(10px)→0` | `.5s ease both`, 스태거 70~120ms |
| `fadeIn` | `opacity 0→1` | `.5s ease both` |
| `popIn` | `scale(.88)→1` + opacity | `.45~.55s ease both`, 강조는 `cubic-bezier(.34,1.2,.64,1)` |
| `slideInR` | `translateX(16px)→0` + opacity | `.5s ease both`, 스태거 120~130ms |
| `growBar` | `width 0→74%` | `.9~1.2s ease-out both` — 게이지·프로그레스 |
| `wfPop` | `scale(.6)→1.12→1` (60%에서 오버슈트) | `.45s cubic-bezier(.34,1.2,.64,1)`, 스태거 **123.3ms** |
| `wfGlow` | `box-shadow 0 → 0 0 0 9px(.28) → 0 0 0 5px(.22)` | `.8~.9s ease-out both` — 완료 지점 강조 링 |
| `wfLine` | `scaleX 0→1` | 커넥터 선 긋기 |
| `mkRiseY` | `scaleY 0→1` | `.9s cubic-bezier(.22,.61,.36,1)` — 세로 바 차오름 |
| `curFade` | `opacity 0→1`, `translateY(6px)→0` | `.3s ease` — 탭 패널 전환 |

### 루프 (infinite)

| 이름 | 키프레임 | 세팅 |
|---|---|---|
| `arrowPulse` | `translateX 0→3px→0`, `opacity .75→1→.75` | `1.6s ease-in-out` |
| `mkFloatY` | `translateY 0→-3px→0`, `opacity .75→1→.75` | `1.8s ease-in-out` |
| `rowHighlight` | 배경색 + `box-shadow 0 0 14px 1px` 점멸 | `2.6s ease-in-out` |
| `spin` | `rotate 360deg` | `.9s linear` |
| `caretBlink` | `opacity 1 / 0` (0~49% / 50~100%) | `1s steps(1)` |
| `mqLeft` / `mqRight` | `translateX 0 ↔ calc(-50% - 6px)` | `88s` / `99s linear` — 마키 |

---

## 3. 타이밍 문법 (이 페이지가 지키는 규칙)

- **등장**: 0.45 ~ 0.6s
- **루프**: 1.6 ~ 2.6s (마키만 88 / 99s)
- **스태거**: 70 ~ 130ms. 항목이 많으면 간격을 줄여 전체 1.2s 안에 끝냄
- **진입 지연**: 블록 첫 요소 0.1 ~ 0.3s → 마지막 요소 1.0 ~ 1.4s. **한 블록의 모션 전체가 1.5s 안에 종료**
- **easing 3종만 사용**
  - 일반 등장 `ease` / `ease-out`
  - 섹션 리빌 `cubic-bezier(.22, .61, .36, 1)` (감속)
  - 강조·포인트 `cubic-bezier(.34, 1.2, .64, 1)` (오버슈트)
- `fill-mode: both` 고정 — 지연 중 깜빡임 방지

## 4. 접근성

```css
@media (prefers-reduced-motion: reduce) {
  .rv { opacity: 1; transform: none; transition: none; }
  .mk * { animation: none !important; }
}
```

---

## 5. 우리 목업에 적용한다면

| 목업 | 모션 |
|---|---|
| 01 디자인 규칙 | 좌측 칩 6개 `fadeUp` 80ms 스태거 → 가운데 화살표 `arrowPulse` 루프 → 우측 규칙 5행 `slideInR` 120ms 스태거 |
| 02 자동화 | 프롬프트 바에 `caretBlink` → 스텝 3개 `fadeUp` 순차, 체크마크만 `popIn` 오버슈트 → 마지막 스텝 퍼플 체크에 `wfGlow` 1회 |
| 03 검증 | 입력 바 `growBar`로 차오르다 임계 지점에서 멈추고, 초과분만 퍼플로 `popIn` |

공통: 블록 진입은 `.rv` 리빌 하나로, 내부 요소는 위 키프레임으로. 루프는 **영역당 1개**만 (이 페이지도 그렇게 함).
