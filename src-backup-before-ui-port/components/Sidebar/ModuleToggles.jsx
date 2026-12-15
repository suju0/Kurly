import { MODULE_DEFS } from "../../constants/layouts";
import SidebarSection from "../ui/SidebarSection";
import Toggle from "../ui/Toggle";

/**
 * 현재 레이아웃이 그 모듈을 그릴 수 있는지.
 *
 * CTA 는 앱 지면 전용 요소라 웹 템플릿에는 그릴 자리가 없다.
 * 켜도 아무 일이 없으면 사용자가 원인을 못 찾으므로 지원 여부를 표시한다.
 */
function isSupported(layout, moduleId) {
  if (!layout) return true;
  if (moduleId === "cta") return Boolean(layout.cta);
  return Boolean(layout.slots[moduleId]);
}

export default function ModuleToggles({ modules, onToggle, layout }) {
  return (
    <SidebarSection title="모듈 표시">
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {MODULE_DEFS.map((m) => {
          const supported = isSupported(layout, m.id);
          return (
            <div
              key={m.id}
              title={supported ? undefined : `${layout?.name} 템플릿에는 이 모듈 자리가 없습니다`}
              style={{
                opacity: supported ? 1 : 0.4,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Toggle checked={modules[m.id]} onChange={() => onToggle(m.id)} label={m.label} />
              {!supported && (
                <span style={{ fontSize: 9, color: "var(--color-text-muted)", fontWeight: 600 }}>
                  미지원
                </span>
              )}
            </div>
          );
        })}
      </div>
    </SidebarSection>
  );
}
