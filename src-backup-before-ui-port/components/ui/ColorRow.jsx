import { useEffect, useRef, useState } from "react";

import { isTransparent, normalizeHex } from "../../lib/color";
import ColorPickerPanel, { RgbInputs } from "./ColorPickerPanel";

/**
 * ColorRow
 *
 * 색 하나를 고치는 컴팩트 행: [색 점] [# HEX] [기본값]
 * 점을 누르면 인라인 피커(채도·명도 + 색상 슬라이더)가 펼쳐진다.
 */

const CHECKER = {
  backgroundImage:
    "linear-gradient(45deg, #D1D5DB 25%, transparent 25%), linear-gradient(-45deg, #D1D5DB 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #D1D5DB 75%), linear-gradient(-45deg, transparent 75%, #D1D5DB 75%)",
  backgroundSize: "8px 8px",
  backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0",
  backgroundColor: "#fff",
};

export default function ColorRow({
  label,
  desc,
  value,
  overridden = false,
  onChange,
  onReset,
  resetLabel = "기본값",
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState(null);
  const rootRef = useRef(null);
  const none = isTransparent(value);

  useEffect(() => setDraft(none ? "" : String(value).replace("#", "")), [value, none]);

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
    onChange(normalized);
  };

  return (
    <div ref={rootRef} style={{ marginBottom: 10 }}>
      {label && (
        <div
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: "var(--color-text-secondary)",
            marginBottom: 5,
          }}
        >
          {label}
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <button
          onClick={() => setOpen((prev) => !prev)}
          aria-label={`${label || "색"} 선택`}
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
            placeholder={none ? "미지정" : "5F0080"}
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
        {onReset && (
          <button
            onClick={onReset}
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
            {resetLabel}
          </button>
        )}
      </div>

      {(error || desc) && (
        <div style={{ fontSize: 10.5, color: "var(--color-text-muted)", marginTop: 5, lineHeight: 1.5 }}>
          {error || desc}
        </div>
      )}

      {open && (
        <div
          style={{
            marginTop: 9,
            padding: 12,
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--color-border)",
            background: "var(--color-surface)",
          }}
        >
          <ColorPickerPanel value={value} onChange={onChange} onEyedropError={setError} />
          <div style={{ marginTop: 10 }}>
            <RgbInputs value={value} onChange={onChange} />
          </div>
        </div>
      )}
    </div>
  );
}
