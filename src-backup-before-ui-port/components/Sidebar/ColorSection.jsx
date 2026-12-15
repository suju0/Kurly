import { useEffect, useRef, useState } from "react";

import { COLOR_ROLES, resolveTheme } from "../../constants/themes";
import { TRANSPARENT, isTransparent, normalizeHex } from "../../lib/color";
import SidebarSection from "../ui/SidebarSection";
import ColorPickerPanel, { RgbInputs } from "../ui/ColorPickerPanel";

/**
 * ColorSection
 *
 * 색을 한 번에 8개 늘어놓지 않고 **역할 하나씩** 고쳐 쓰는 형태.
 * 행 구성: [색 점] [# HEX 입력] [기본값]
 * 점을 누르면 Figma 식 인라인 피커(채도·명도 + 색상 슬라이더)가 펼쳐진다.
 */

const CHECKER = {
  backgroundImage:
    "linear-gradient(45deg, #D1D5DB 25%, transparent 25%), linear-gradient(-45deg, #D1D5DB 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #D1D5DB 75%), linear-gradient(-45deg, transparent 75%, #D1D5DB 75%)",
  backgroundSize: "8px 8px",
  backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0",
  backgroundColor: "#fff",
};

const selectStyle = {
  width: "100%",
  padding: "8px 9px",
  borderRadius: "var(--radius-sm)",
  border: "1px solid var(--color-border)",
  fontSize: 12,
  fontWeight: 600,
  background: "var(--color-card)",
  color: "var(--color-text-primary)",
  marginBottom: 8,
};

export default function ColorSection({ theme, overrides, onChange, onReset, onResetAll }) {
  const [roleKey, setRoleKey] = useState(COLOR_ROLES[0].key);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState(null);
  const rootRef = useRef(null);

  const role = COLOR_ROLES.find((r) => r.key === roleKey) || COLOR_ROLES[0];
  const effective = resolveTheme(theme, overrides);
  const value = effective[role.key];
  const none = isTransparent(value);
  const overridden = Boolean(overrides?.[role.key]);
  const overriddenRoles = COLOR_ROLES.filter((r) => overrides?.[r.key]);

  useEffect(() => setDraft(none ? "" : value.replace("#", "")), [value, none]);

  // 바깥 클릭 시 피커 닫기
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const commitHex = (raw) => {
    const normalized = normalizeHex(raw);
    if (!normalized) {
      setError("HEX 6자리로 입력해 주세요");
      return;
    }
    setError(null);
    onChange(role.key, normalized);
  };

  return (
    <SidebarSection title="컬러">
      <div ref={rootRef}>
        <select value={roleKey} onChange={(e) => setRoleKey(e.target.value)} style={selectStyle}>
          {COLOR_ROLES.map((r) => (
            <option key={r.key} value={r.key}>
              {r.label}
              {overrides?.[r.key] ? " ●" : ""}
            </option>
          ))}
        </select>

        {/* [점] [HEX] [기본값] */}
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <button
            onClick={() => setOpen((prev) => !prev)}
            aria-label={`${role.label} 색 선택`}
            style={{
              width: 26,
              height: 26,
              borderRadius: "50%",
              flexShrink: 0,
              border: open ? "2px solid var(--color-primary)" : "1px solid rgba(0,0,0,0.14)",
              ...(none ? CHECKER : { background: value }),
            }}
          />
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "0 9px",
              height: 32,
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--color-border)",
              background: "var(--color-card)",
            }}
          >
            <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>#</span>
            <input
              value={none ? "" : draft}
              placeholder={none ? "지정 안 함" : "5F0080"}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => draft && commitHex(draft)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitHex(draft);
              }}
              style={{
                flex: 1,
                minWidth: 0,
                border: "none",
                outline: "none",
                fontSize: 12,
                fontWeight: 600,
                fontFamily: "inherit",
                fontVariantNumeric: "tabular-nums",
                letterSpacing: "0.02em",
                background: "transparent",
                color: "var(--color-text-primary)",
              }}
            />
          </div>
          <button
            onClick={() => onReset(role.key)}
            disabled={!overridden}
            style={{
              padding: "0 10px",
              height: 32,
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--color-border)",
              background: "var(--color-card)",
              fontSize: 11,
              fontWeight: 700,
              color: overridden ? "var(--color-primary)" : "var(--color-text-muted)",
              opacity: overridden ? 1 : 0.55,
              flexShrink: 0,
            }}
          >
            기본값
          </button>
        </div>

        <div style={{ fontSize: 10.5, color: "var(--color-text-muted)", marginTop: 6, lineHeight: 1.5 }}>
          {error || role.desc}
        </div>

        {open && (
          <div
            style={{
              marginTop: 10,
              padding: 12,
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--color-border)",
              background: "var(--color-surface)",
            }}
          >
            <ColorPickerPanel
              value={value}
              onChange={(hex) => onChange(role.key, hex)}
              onEyedropError={setError}
            />
            <div style={{ marginTop: 10 }}>
              <RgbInputs value={value} onChange={(hex) => onChange(role.key, hex)} />
            </div>
          </div>
        )}

        {role.allowNone && (
          <button
            onClick={() => onChange(role.key, TRANSPARENT)}
            disabled={none}
            style={{
              width: "100%",
              marginTop: 8,
              padding: "8px 0",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--color-border)",
              background: none ? "var(--color-primary-light)" : "var(--color-card)",
              fontSize: 11,
              fontWeight: 700,
              color: none ? "var(--color-primary)" : "var(--color-text-primary)",
            }}
          >
            {none ? "배경 없음 (투명) 적용됨" : "배경 없음 (투명)"}
          </button>
        )}

        {/* 지정한 색 요약 */}
        {overriddenRoles.length > 0 && (
          <div
            style={{
              marginTop: 12,
              paddingTop: 10,
              borderTop: "1px solid var(--color-border)",
              display: "flex",
              alignItems: "center",
              gap: 6,
              flexWrap: "wrap",
            }}
          >
            {overriddenRoles.map((r) => (
              <button
                key={r.key}
                onClick={() => {
                  setRoleKey(r.key);
                  setOpen(false);
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "4px 8px",
                  borderRadius: 999,
                  border: "1px solid var(--color-border)",
                  background: "var(--color-card)",
                  fontSize: 10.5,
                  fontWeight: 600,
                  color: "var(--color-text-secondary)",
                }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    border: "1px solid rgba(0,0,0,0.12)",
                    ...(isTransparent(overrides[r.key]) ? CHECKER : { background: overrides[r.key] }),
                  }}
                />
                {r.label}
              </button>
            ))}
            <button
              onClick={onResetAll}
              style={{
                marginLeft: "auto",
                background: "none",
                border: "none",
                fontSize: 10.5,
                fontWeight: 700,
                color: "var(--color-text-muted)",
              }}
            >
              전체 초기화
            </button>
          </div>
        )}
      </div>
    </SidebarSection>
  );
}
