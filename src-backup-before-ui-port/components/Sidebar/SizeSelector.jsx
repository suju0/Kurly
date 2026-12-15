import { SIZES } from "../../constants/sizes";
import SidebarSection from "../ui/SidebarSection";
import Chip from "../ui/Chip";

/**
 * 템플릿의 권장 규격과 비율이 얼마나 다른지.
 * 템플릿의 y 값은 권장 규격 기준으로 잡혀 있어, 비율이 크게 다르면
 * 텍스트 간격이 의도와 달라진다. 그 사실을 숨기지 않고 알려 준다.
 */
function aspectGap(size, recommended) {
  if (!recommended) return 0;
  return Math.abs(size.w / size.h / (recommended.w / recommended.h) - 1);
}

export default function SizeSelector({ selected, onSelect, channel, recommendedId, layoutName }) {
  const sizes = SIZES.filter((s) => s.channel === channel);
  const recommended = SIZES.find((s) => s.id === recommendedId);
  const mismatch = recommended && recommended.id !== selected.id && aspectGap(selected, recommended) > 0.35;

  return (
    <SidebarSection title="배너 사이즈">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {sizes.map((s) => (
          <Chip key={s.id} selected={selected.id === s.id} onClick={() => onSelect(s)}>
            {s.label}
            {s.id === recommendedId && (
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  color: "var(--color-primary)",
                  background: "var(--color-primary-light)",
                  borderRadius: 999,
                  padding: "1px 5px",
                }}
              >
                권장
              </span>
            )}
          </Chip>
        ))}
      </div>

      <div
        style={{
          marginTop: 10,
          padding: "9px 12px",
          background: "var(--color-surface)",
          borderRadius: "var(--radius-md)",
          fontSize: 11,
          color: "var(--color-text-secondary)",
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span style={{ fontWeight: 600 }}>
          {selected.w} × {selected.h}px
        </span>
        <span>{selected.desc}</span>
      </div>

      {mismatch && (
        <div
          style={{
            marginTop: 8,
            padding: "8px 10px",
            borderRadius: "var(--radius-sm)",
            background: "#FFFBEB",
            color: "#92400E",
            fontSize: 10.5,
            lineHeight: 1.55,
          }}
        >
          {layoutName} 템플릿은 {recommended.label} ({recommended.w}×{recommended.h}) 기준입니다.
          비율이 많이 달라 텍스트 간격이 의도와 다를 수 있어요 — 위치 편집으로 조정하거나
          권장 규격을 쓰세요.
        </div>
      )}
    </SidebarSection>
  );
}
