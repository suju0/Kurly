/** 투명(미지정) 스와치용 체커 패턴 */
const CHECKER =
  "linear-gradient(45deg, #D1D5DB 25%, transparent 25%), linear-gradient(-45deg, #D1D5DB 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #D1D5DB 75%), linear-gradient(-45deg, transparent 75%, #D1D5DB 75%)";

export default function Chip({ selected, onClick, children, color, transparentSwatch = false }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "7px 11px",
        borderRadius: "var(--radius-sm)",
        border: `1px solid ${selected ? "var(--color-primary)" : "var(--color-border-strong)"}`,
        background: selected ? "var(--color-primary-light)" : "var(--color-card)",
        color: selected ? "var(--color-primary)" : "var(--color-text-secondary)",
        fontSize: 12,
        fontWeight: selected ? 700 : 500,
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
      }}
    >
      {(color || transparentSwatch) && (
        <span
          style={{
            width: 11,
            height: 11,
            borderRadius: "50%",
            display: "inline-block",
            border: "1px solid rgba(0,0,0,0.08)",
            ...(transparentSwatch
              ? {
                  backgroundImage: CHECKER,
                  backgroundSize: "6px 6px",
                  backgroundPosition: "0 0, 0 3px, 3px -3px, -3px 0",
                  backgroundColor: "#fff",
                }
              : { background: color }),
          }}
        />
      )}
      {children}
    </button>
  );
}
