/**
 * 배경 그라데이션 (Linear Gradient)
 *
 * 포토 오버레이 레이아웃에서 사진 위에 얹는 그라데이션.
 * 목적은 장식이 아니라 **가독성**이다 — 텍스트가 놓인 쪽에 색을 깔아 대비를 확보하고,
 * 반대쪽은 색을 옅게 하거나 아예 지정하지 않아 사진이 그대로 보이게 한다.
 *
 * 값 규칙
 * - from: null 이면 현재 테마의 배경색을 따라간다 (테마를 바꾸면 같이 바뀜)
 * - to:   null 이면 "미지정" = 완전 투명 (사진이 그대로 노출)
 * - midpoint: from 색이 그대로 유지되는 지점(%). 텍스트 영역 폭에 맞추는 값.
 */

import { isTransparent, withAlpha } from "./color";

/** 테마 배경까지 미지정일 때 그라데이션이 기준으로 삼는 색 */
export const GRADIENT_FALLBACK_COLOR = "#111111";

export const DEFAULT_GRADIENT = {
  enabled: true,
  angle: 90, // CSS 기준 90deg = 왼쪽 → 오른쪽
  from: null, // null = 테마 배경색 사용
  fromOpacity: 0.92,
  to: null, // null = 미지정(투명)
  toOpacity: 0.15,
  midpoint: 45,
};

/** 방향 프리셋 — 슬라이더 없이도 흔한 구도를 한 번에 잡도록 */
export const GRADIENT_DIRECTIONS = [
  { angle: 90, label: "좌 → 우", desc: "텍스트 좌측 · 사진 우측" },
  { angle: 270, label: "우 → 좌", desc: "텍스트 우측 · 사진 좌측" },
  { angle: 180, label: "상 → 하", desc: "텍스트 상단" },
  { angle: 135, label: "대각선", desc: "좌상단 강조" },
];

/**
 * 시작 색을 지정하지 않았을 때 기준이 되는 색.
 * 테마 배경을 따라가되, 그것마저 미지정(투명)이면 폴백 색을 쓴다.
 */
export function resolveGradientBase(theme) {
  return isTransparent(theme?.bg) ? GRADIENT_FALLBACK_COLOR : theme.bg;
}

/** 그라데이션이 실제로 화면에 영향을 주는지 (미사용/완전 투명 판정) */
export function isGradientVisible(gradient) {
  if (!gradient?.enabled) return false;
  return gradient.fromOpacity > 0.01 || (gradient.to && gradient.toOpacity > 0.01);
}

/**
 * CSS linear-gradient 문자열 생성.
 * 프리뷰와 Export 가 같은 함수를 쓰므로 결과가 갈라지지 않는다.
 *
 * @param {object} gradient DEFAULT_GRADIENT 형태
 * @param {object} theme resolveTheme() 결과
 * @returns {string|null} CSS background 값 (그릴 필요가 없으면 null)
 */
export function resolveGradient(gradient, theme) {
  if (!isGradientVisible(gradient)) return null;

  // from 이 미지정이고 테마 배경도 투명이면 기준색이 없으므로 어두운색으로 대체
  const fromColor = gradient.from || resolveGradientBase(theme);
  const start = withAlpha(fromColor, gradient.fromOpacity);
  // 끝 색 미지정 = from 색의 알파 0 (transparent 키워드를 쓰면 일부 엔진에서 회색으로 페이드)
  const end = gradient.to ? withAlpha(gradient.to, gradient.toOpacity) : withAlpha(fromColor, 0);

  const mid = Math.max(0, Math.min(100, gradient.midpoint));
  return `linear-gradient(${gradient.angle}deg, ${start} 0%, ${start} ${mid}%, ${end} 100%)`;
}
