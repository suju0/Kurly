import { EXPAND_DIRECTIONS, EXPAND_METHODS } from "../../lib/imageExpand";
import { MAX_CARVE_RATIO } from "../../lib/seamCarve";
import { DEFAULT_TRANSFORM, MAX_SCALE, MIN_SCALE, isTransformed } from "../../lib/imageTransform";
import SidebarSection from "../ui/SidebarSection";

/**
 * ImageAdjustPanel
 *
 * 배경 이미지 업로드 영역 아래에 붙는 포토샵 스타일 조정 패널.
 * 직접 조작(8핸들·드래그·휠)은 미리보기 캔버스에서 하고, 여기서는
 * 수치 조정과 배경 확장 / 내용 인식 비율 같은 파괴적 편집을 담당한다.
 */

const labelStyle = {
  fontSize: 11,
  fontWeight: 600,
  color: "var(--color-text-secondary)",
  marginBottom: 4,
  display: "block",
};

const valueStyle = { color: "var(--color-text-muted)", fontWeight: 500 };

const chipButton = (active) => ({
  flex: 1,
  padding: "6px 4px",
  borderRadius: 6,
  border: active ? "1.5px solid var(--color-primary)" : "1.5px solid var(--color-border)",
  background: active ? "var(--color-primary-light)" : "var(--color-card)",
  color: active ? "var(--color-primary)" : "var(--color-text-secondary)",
  fontSize: 11,
  fontWeight: 700,
});

const actionButton = (variant, disabled) => ({
  width: "100%",
  padding: "8px 12px",
  borderRadius: "var(--radius-md)",
  border: variant === "solid" ? "none" : "1.5px solid var(--color-border)",
  background: variant === "solid" ? "var(--color-primary)" : "var(--color-card)",
  color: variant === "solid" ? "#fff" : "var(--color-text-primary)",
  fontSize: 11,
  fontWeight: 700,
  marginBottom: 8,
  opacity: disabled ? 0.5 : 1,
  cursor: disabled ? "not-allowed" : "pointer",
});

const NUDGE = 0.02;

export default function ImageAdjustPanel({
  image,
  editing,
  onToggleEditing,
  onTransformChange,
  bannerSize,
  expandDirs,
  onToggleDir,
  expandAmount,
  onAmountChange,
  expandMethod,
  onMethodChange,
  onExpand,
  onContentAwareScale,
  onRevertEdits,
  status,
}) {
  if (!image?.src) return null;

  const transform = { ...DEFAULT_TRANSFORM, ...image.transform };
  const running = status?.running;
  const targetRatio = bannerSize.w / bannerSize.h;
  const sourceRatio = (image.srcSize?.w || 1) / (image.srcSize?.h || 1);
  const ratioGap = targetRatio / sourceRatio;
  const activeMethod = EXPAND_METHODS.find((m) => m.id === expandMethod);
  const anyDir = Object.values(expandDirs).some(Boolean);

  const nudge = (dx, dy) =>
    onTransformChange({ ...transform, x: transform.x + dx, y: transform.y + dy });

  return (
    <SidebarSection title="이미지 조정">
      <button
        onClick={onToggleEditing}
        style={actionButton(editing ? "solid" : "outline", false)}
        title="미리보기에서 8개 핸들로 크기를, 드래그로 위치를 조정합니다"
      >
        {editing ? "조정 모드 ON — 미리보기에서 조작" : "미리보기에서 직접 조정"}
      </button>

      <div style={{ fontSize: 10, color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: 10 }}>
        핸들 드래그로 비율 유지 확대·축소(반대쪽 고정), 본체 드래그로 이동, 마우스 휠로 확대·축소.
      </div>

      <label style={labelStyle}>
        크기 <span style={valueStyle}>{Math.round(transform.scale * 100)}%</span>
      </label>
      <input
        type="range"
        min={MIN_SCALE}
        max={MAX_SCALE}
        step={0.01}
        value={transform.scale}
        onChange={(e) => onTransformChange({ ...transform, scale: parseFloat(e.target.value) })}
        style={{ width: "100%", marginBottom: 8 }}
      />

      <label style={labelStyle}>
        위치{" "}
        <span style={valueStyle}>
          X {Math.round(transform.x * 100)}% · Y {Math.round(transform.y * 100)}%
        </span>
      </label>
      <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
        <button onClick={() => nudge(-NUDGE, 0)} style={chipButton(false)}>
          ←
        </button>
        <button onClick={() => nudge(NUDGE, 0)} style={chipButton(false)}>
          →
        </button>
        <button onClick={() => nudge(0, -NUDGE)} style={chipButton(false)}>
          ↑
        </button>
        <button onClick={() => nudge(0, NUDGE)} style={chipButton(false)}>
          ↓
        </button>
      </div>

      <button
        onClick={() => onTransformChange({ ...DEFAULT_TRANSFORM })}
        disabled={!isTransformed(transform)}
        style={actionButton("outline", !isTransformed(transform))}
      >
        위치·크기 초기화 (100% 채우기)
      </button>

      {/* ------------------ 배경 확장 ------------------ */}
      <div style={{ height: 1, background: "var(--color-border)", margin: "6px 0 12px" }} />

      <label style={labelStyle}>배경 확장 (생성형 확장)</label>
      <div style={{ fontSize: 10, color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: 8 }}>
        캔버스를 늘리고 늘어난 부분을 채웁니다. 텍스트가 놓일 빈 배경을 만들 때 사용하세요.
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
        {EXPAND_DIRECTIONS.map((dir) => (
          <button
            key={dir.id}
            onClick={() => onToggleDir(dir.id)}
            style={chipButton(Boolean(expandDirs[dir.id]))}
          >
            {dir.label}
          </button>
        ))}
      </div>

      <label style={labelStyle}>
        확장량 <span style={valueStyle}>원본의 {Math.round(expandAmount * 100)}%</span>
      </label>
      <input
        type="range"
        min={0.1}
        max={1}
        step={0.05}
        value={expandAmount}
        onChange={(e) => onAmountChange(parseFloat(e.target.value))}
        style={{ width: "100%", marginBottom: 8 }}
      />

      <label style={labelStyle}>채우기 방식</label>
      <select
        value={expandMethod}
        onChange={(e) => onMethodChange(e.target.value)}
        style={{
          width: "100%",
          padding: "7px 8px",
          borderRadius: "var(--radius-sm)",
          border: "1.5px solid var(--color-border)",
          fontSize: 11,
          background: "var(--color-card)",
          marginBottom: 4,
        }}
      >
        {EXPAND_METHODS.map((m) => (
          <option key={m.id} value={m.id} disabled={!m.available()}>
            {m.name} — {m.desc}
            {m.available() ? "" : " (미설정)"}
          </option>
        ))}
      </select>
      <div style={{ fontSize: 10, color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: 8 }}>
        {activeMethod?.hint}
      </div>

      <button
        onClick={onExpand}
        disabled={running || !anyDir}
        style={actionButton("solid", running || !anyDir)}
      >
        {running ? `${status.label}…` : "배경 확장 실행"}
      </button>

      {/* ------------------ 내용 인식 비율 ------------------ */}
      <label style={labelStyle}>내용 인식 비율</label>
      <div style={{ fontSize: 10, color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: 8 }}>
        피사체는 유지하고 여백이 많은 부분만 늘려 배너 비율에 맞춥니다. 현재 배너{" "}
        {bannerSize.w}×{bannerSize.h} ({targetRatio.toFixed(2)}:1) · 이미지 {sourceRatio.toFixed(2)}:1
        {ratioGap > MAX_CARVE_RATIO && " — 차이가 커서 여러 번 실행이 필요합니다"}
      </div>
      <button onClick={onContentAwareScale} disabled={running} style={actionButton("outline", running)}>
        배너 비율에 맞추기
      </button>

      {running && (
        <div
          style={{
            height: 4,
            background: "var(--color-border)",
            borderRadius: 2,
            overflow: "hidden",
            marginBottom: 8,
          }}
        >
          <div
            style={{
              width: `${Math.round((status.ratio || 0) * 100)}%`,
              height: "100%",
              background: "var(--color-primary)",
              transition: "width 0.2s",
            }}
          />
        </div>
      )}

      {status?.error && (
        <div
          style={{
            padding: "7px 9px",
            borderRadius: 6,
            background: "#FEF2F2",
            color: "#B91C1C",
            fontSize: 10,
            lineHeight: 1.5,
            marginBottom: 8,
          }}
        >
          {status.error}
        </div>
      )}
      {status?.warning && !status?.error && (
        <div
          style={{
            padding: "7px 9px",
            borderRadius: 6,
            background: "#FFFBEB",
            color: "#92400E",
            fontSize: 10,
            lineHeight: 1.5,
            marginBottom: 8,
          }}
        >
          {status.warning}
        </div>
      )}

      {image.edits?.length > 0 && (
        <>
          <div
            style={{
              fontSize: 10,
              color: "var(--color-primary)",
              fontWeight: 700,
              lineHeight: 1.5,
              marginBottom: 6,
            }}
          >
            적용된 편집: {image.edits.join(" → ")}
            <span style={{ color: "var(--color-text-muted)", fontWeight: 500 }}>
              {" "}
              · 현재 {image.srcSize?.w}×{image.srcSize?.h}px
            </span>
          </div>
          <button onClick={onRevertEdits} style={actionButton("outline", false)}>
            업로드 원본으로 되돌리기
          </button>
        </>
      )}
    </SidebarSection>
  );
}
