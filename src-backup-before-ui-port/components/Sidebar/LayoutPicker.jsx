import { LAYOUTS } from "../../constants/layouts";
import SidebarSection from "../ui/SidebarSection";

export default function LayoutPicker({ selected, onSelect, channel }) {
  const layouts = LAYOUTS.filter((l) => l.channel === channel);

  return (
    <SidebarSection title="레이아웃 템플릿">
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {layouts.map((l) => {
          const active = selected === l.id;
          return (
            <button
              key={l.id}
              onClick={() => onSelect(l.id)}
              style={{
                padding: "11px 13px",
                borderRadius: "var(--radius-md)",
                border: active ? "1.5px solid var(--color-primary)" : "1.5px solid var(--color-border)",
                background: active ? "var(--color-primary-light)" : "var(--color-card)",
                textAlign: "left",
                display: "flex",
                alignItems: "center",
                gap: 11,
              }}
            >
              <span
                style={{
                  fontSize: 17,
                  color: active ? "var(--color-primary)" : "var(--color-text-muted)",
                }}
              >
                {l.icon}
              </span>
              <div>
                <div
                  style={{
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: active ? "var(--color-primary)" : "var(--color-text-primary)",
                  }}
                >
                  {l.name}
                </div>
                <div style={{ fontSize: 10.5, color: "var(--color-text-muted)", marginTop: 2 }}>
                  {l.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </SidebarSection>
  );
}
