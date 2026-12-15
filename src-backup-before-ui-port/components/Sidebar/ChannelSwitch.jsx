import { LAYOUT_CHANNELS } from "../../constants/layouts";

/**
 * ChannelSwitch
 *
 * 웹 / 앱 지면 선택. 이 값이 사이즈 프리셋과 레이아웃 템플릿 목록을 모두 가른다.
 * 두 채널을 한 번에 보여주면 목록이 길고 잘못 고르기 쉬워서 한쪽만 노출한다.
 */
export default function ChannelSwitch({ channel, onChange }) {
  return (
    <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--color-border)" }}>
      <div
        style={{
          fontSize: 11,
          fontWeight: 700,
          color: "var(--color-text-muted)",
          marginBottom: 8,
          letterSpacing: "0.01em",
        }}
      >
        지면 선택
      </div>
      <div
        role="group"
        aria-label="지면 선택"
        style={{
          display: "flex",
          gap: 4,
          padding: 4,
          background: "var(--color-surface)",
          borderRadius: "var(--radius-md)",
        }}
      >
        {LAYOUT_CHANNELS.map((c) => {
          const active = c.id === channel;
          return (
            <button
              key={c.id}
              onClick={() => onChange(c.id)}
              style={{
                flex: 1,
                padding: "8px 0",
                borderRadius: "var(--radius-sm)",
                border: "none",
                background: active ? "var(--color-card)" : "transparent",
                color: active ? "var(--color-text-primary)" : "var(--color-text-muted)",
                fontSize: 13,
                fontWeight: 700,
                boxShadow: active ? "var(--shadow-card)" : "none",
              }}
            >
              {c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
