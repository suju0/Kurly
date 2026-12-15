import { GRADIENT_DIRECTIONS, resolveGradient, resolveGradientBase } from "../../lib/gradient";
import { isTransparent } from "../../lib/color";
import SidebarSection from "../ui/SidebarSection";
import Toggle from "../ui/Toggle";
import ColorRow from "../ui/ColorRow";

/**
 * GradientEditor
 *
 * 배경 이미지가 있을 때 사진 위에 얹는 리니어 그라데이션 설정.
 * 텍스트가 놓인 쪽에 색을 깔아 가독성을 확보하고, 반대쪽은 옅게 하거나
 * 아예 지정하지 않아(투명) 사진을 그대로 노출한다.
 */

const labelStyle = {
  fontSize: 11,
  fontWeight: 600,
  color: "var(--color-text-secondary)",
  marginBottom: 4,
  display: "block",
};

const valueStyle = { color: "var(--color-text-muted)", fontWeight: 500 };

const directionButton = (active) => ({
  flex: "1 1 45%",
  padding: "6px 8px",
  borderRadius: 6,
  border: active ? "1.5px solid var(--color-primary)" : "1.5px solid var(--color-border)",
  background: active ? "var(--color-primary-light)" : "var(--color-card)",
  color: active ? "var(--color-primary)" : "var(--color-text-secondary)",
  fontSize: 11,
  fontWeight: 700,
});

export default function GradientEditor({ gradient, theme, onChange }) {
  const css = resolveGradient(gradient, theme);
  const endUnset = !gradient.to;
  // 시작 색을 지정하지 않았으면 실제 렌더에 쓰이는 기준색을 그대로 보여준다
  const fromValue = gradient.from || resolveGradientBase(theme);
  const fromLabel = gradient.from
    ? "시작 색"
    : isTransparent(theme.bg)
      ? "기본값 사용 (배경 없음)"
      : "테마 배경 사용";

  return (
    <SidebarSection title="배경 그라데이션">
      <Toggle
        checked={gradient.enabled}
        onChange={() => onChange({ enabled: !gradient.enabled })}
        label="그라데이션 사용"
      />

      <div style={{ fontSize: 10, color: "var(--color-text-muted)", lineHeight: 1.5, margin: "6px 0 10px" }}>
        배경 사진 위에 얹는 레이어입니다. 텍스트 쪽에 색을 깔아 가독성을 확보하고
        반대쪽은 옅게 두거나 지정하지 않으면 사진이 그대로 보입니다.
      </div>

      {gradient.enabled && (
        <>
          {/* 결과 미리보기 바 */}
          <div
            className="preview-checker"
            style={{
              height: 34,
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--color-border)",
              overflow: "hidden",
              marginBottom: 10,
            }}
          >
            <div style={{ width: "100%", height: "100%", background: css || "none" }} />
          </div>

          <label style={labelStyle}>방향</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
            {GRADIENT_DIRECTIONS.map((dir) => (
              <button
                key={dir.angle}
                onClick={() => onChange({ angle: dir.angle })}
                title={dir.desc}
                style={directionButton(gradient.angle === dir.angle)}
              >
                {dir.label}
              </button>
            ))}
          </div>

          <label style={labelStyle}>
            각도 <span style={valueStyle}>{gradient.angle}°</span>
          </label>
          <input
            type="range"
            min={0}
            max={345}
            step={15}
            value={gradient.angle}
            onChange={(e) => onChange({ angle: parseInt(e.target.value, 10) })}
            style={{ width: "100%", marginBottom: 12 }}
          />

          <ColorRow
            label={`시작 색 · ${fromLabel}`}
            desc="텍스트가 놓인 쪽 색. 기본값은 테마 배경색을 따라갑니다."
            value={fromValue}
            overridden={Boolean(gradient.from)}
            onChange={(hex) => onChange({ from: hex })}
            onReset={() => onChange({ from: null })}
          />

          <label style={labelStyle}>
            시작 불투명도 <span style={valueStyle}>{Math.round(gradient.fromOpacity * 100)}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={gradient.fromOpacity}
            onChange={(e) => onChange({ fromOpacity: parseFloat(e.target.value) })}
            style={{ width: "100%", marginBottom: 10 }}
          />

          <label style={labelStyle}>
            전환 지점 <span style={valueStyle}>{gradient.midpoint}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={gradient.midpoint}
            onChange={(e) => onChange({ midpoint: parseInt(e.target.value, 10) })}
            style={{ width: "100%", marginBottom: 4 }}
          />
          <div style={{ fontSize: 10, color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: 12 }}>
            시작 색이 그대로 유지되는 지점입니다. 텍스트 영역 폭에 맞추세요.
          </div>

          <ColorRow
            label={endUnset ? "끝 색 · 미지정 (사진 노출)" : "끝 색 (사진 쪽)"}
            desc="지정하지 않으면 완전히 투명해져 사진이 그대로 보입니다."
            value={gradient.to || "transparent"}
            overridden={Boolean(gradient.to)}
            onChange={(hex) => onChange({ to: hex })}
            onReset={() => onChange({ to: null })}
            resetLabel="미지정"
          />

          {!endUnset && (
            <>
              <label style={labelStyle}>
                끝 불투명도 <span style={valueStyle}>{Math.round(gradient.toOpacity * 100)}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={gradient.toOpacity}
                onChange={(e) => onChange({ toOpacity: parseFloat(e.target.value) })}
                style={{ width: "100%" }}
              />
            </>
          )}
        </>
      )}
    </SidebarSection>
  );
}
