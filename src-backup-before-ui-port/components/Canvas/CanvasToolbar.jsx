import { EXPORT_FORMATS, EXPORT_SCALES } from "../../lib/exportImage";

const segmentBase = {
  padding: "5px 11px",
  border: "none",
  background: "transparent",
  fontSize: 11,
  fontWeight: 700,
  color: "var(--color-text-secondary)",
  borderRadius: 6,
  lineHeight: 1.4,
};

function Segmented({ items, value, onChange, ariaLabel }) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      style={{
        display: "inline-flex",
        gap: 2,
        padding: 2,
        background: "var(--color-surface)",
        borderRadius: 8,
        border: "1px solid var(--color-border)",
      }}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            title={item.desc}
            style={{
              ...segmentBase,
              background: active ? "var(--color-card)" : "transparent",
              color: active ? "var(--color-primary)" : "var(--color-text-secondary)",
              boxShadow: active ? "var(--shadow-card)" : "none",
            }}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

const actionButton = (variant, disabled) => ({
  padding: "7px 14px",
  borderRadius: "var(--radius-md)",
  fontSize: 12,
  fontWeight: 700,
  border: variant === "solid" ? "none" : "1.5px solid var(--color-border)",
  background: variant === "solid" ? "var(--color-primary)" : "var(--color-card)",
  color: variant === "solid" ? "#fff" : "var(--color-text-primary)",
  opacity: disabled ? 0.5 : 1,
  cursor: disabled ? "not-allowed" : "pointer",
  whiteSpace: "nowrap",
});

export default function CanvasToolbar({
  editMode,
  onEditModeChange,
  imageAvailable,
  movedCount,
  onResetOffsets,
  onResetTransform,
  transformChanged,
  format,
  onFormatChange,
  scale,
  onScaleChange,
  outputSize,
  indicatorAvailable,
  showIndicator,
  onToggleIndicator,
}) {
  const toggle = (mode) => onEditModeChange(editMode === mode ? "none" : mode);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap",
        padding: "10px 20px",
        background: "var(--color-card)",
        borderBottom: "1px solid var(--color-border)",
      }}
    >
      <button
        onClick={() => toggle("slots")}
        title="캔버스에서 모듈을 드래그해 위치를 미세 조정합니다"
        style={actionButton(editMode === "slots" ? "solid" : "outline", false)}
      >
        {editMode === "slots" ? "위치 편집 ON" : "위치 편집"}
      </button>

      <button
        onClick={() => toggle("image")}
        disabled={!imageAvailable}
        title={
          imageAvailable
            ? "8개 핸들·드래그·휠로 배경 이미지의 위치와 크기를 조정합니다"
            : "배경 이미지를 업로드하면 사용할 수 있습니다"
        }
        style={actionButton(editMode === "image" ? "solid" : "outline", !imageAvailable)}
      >
        {editMode === "image" ? "이미지 조정 ON" : "이미지 조정"}
      </button>

      <button
        onClick={onResetOffsets}
        disabled={movedCount === 0}
        style={actionButton("outline", movedCount === 0)}
        title="드래그로 조정한 위치를 레이아웃 기본값으로 되돌립니다"
      >
        위치 초기화{movedCount > 0 ? ` (${movedCount})` : ""}
      </button>

      <button
        onClick={onResetTransform}
        disabled={!transformChanged}
        style={actionButton("outline", !transformChanged)}
        title="배경 이미지의 위치·크기를 기본값(100% 채우기)으로 되돌립니다"
      >
        이미지 초기화
      </button>

      {/* 캐러셀이 있는 지면은 앱 홈 메인 배너(1125×840) 하나뿐이라 그때만 노출한다 */}
      {indicatorAvailable && (
        <button
          onClick={onToggleIndicator}
          title="캐러셀 인디케이터는 미리보기에만 표시되며 내려받는 배너 이미지에는 포함되지 않습니다"
          style={actionButton(showIndicator ? "solid" : "outline", false)}
        >
          {showIndicator ? "인디케이터 표시 ON" : "인디케이터 표시"}
        </button>
      )}

      <div style={{ width: 1, height: 22, background: "var(--color-border)" }} />

      <span style={{ fontSize: 11, fontWeight: 600, color: "var(--color-text-muted)" }}>포맷</span>
      <Segmented items={EXPORT_FORMATS} value={format} onChange={onFormatChange} ariaLabel="내보내기 포맷" />

      <span style={{ fontSize: 11, fontWeight: 600, color: "var(--color-text-muted)" }}>배율</span>
      <Segmented items={EXPORT_SCALES} value={scale} onChange={onScaleChange} ariaLabel="내보내기 배율" />

      <div style={{ flex: 1 }} />

      <span style={{ fontSize: 11, color: "var(--color-text-muted)", fontWeight: 600 }}>
        결과물 {outputSize.w} × {outputSize.h}px
      </span>
    </div>
  );
}
