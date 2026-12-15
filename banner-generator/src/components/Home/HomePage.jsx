import { BUILDER_GROUPS, countBuilders } from "../../constants/builders";
import KurlyLogo from "../ui/KurlyLogo";
import BuilderIcon from "./BuilderIcon";

/**
 * HomePage
 *
 * 첫 진입 화면. 바로 편집기로 들어가지 않고 **어떤 빌더를 쓸지 고르는 허브**다.
 * 목록은 constants/builders.js 의 BUILDER_GROUPS 를 그대로 그린다 —
 * 이 컴포넌트는 어떤 빌더가 있는지 모르고, 빌더가 늘어도 손댈 일이 없다.
 */

const sidebarLabel = {
  fontSize: 11.5,
  color: "var(--color-text-secondary)",
  fontWeight: 600,
};

function CountRow({ label, value, tone }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <span style={sidebarLabel}>{label}</span>
      <span
        style={{
          minWidth: 26,
          textAlign: "center",
          padding: "2px 8px",
          borderRadius: 999,
          fontSize: 11,
          fontWeight: 700,
          fontVariantNumeric: "tabular-nums",
          color: tone === "live" ? "var(--color-primary)" : "var(--color-text-muted)",
          background: tone === "live" ? "var(--color-primary-light)" : "var(--color-surface)",
        }}
      >
        {value}
      </span>
    </div>
  );
}

function BuilderCard({ builder, onOpen }) {
  const planned = builder.status === "planned";

  return (
    <button
      type="button"
      disabled={planned}
      onClick={() => onOpen(builder)}
      aria-label={`${builder.name} 열기`}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "18px 20px",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--color-border)",
        background: planned ? "var(--color-surface)" : "var(--color-card)",
        textAlign: "left",
        cursor: planned ? "default" : "pointer",
        opacity: planned ? 0.62 : 1,
        transition: "border-color 0.15s ease, box-shadow 0.15s ease",
      }}
      onMouseEnter={(e) => {
        if (planned) return;
        e.currentTarget.style.borderColor = "var(--color-primary)";
        e.currentTarget.style.boxShadow = "0 2px 10px rgba(95, 0, 128, 0.07)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--color-border)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <span
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          background: planned ? "var(--color-border)" : "var(--color-primary-light)",
          color: planned ? "var(--color-text-muted)" : "var(--color-primary)",
        }}
      >
        <BuilderIcon name={builder.icon} />
      </span>

      <span style={{ flex: 1, minWidth: 0 }}>
        <span
          style={{
            display: "block",
            fontSize: 14,
            fontWeight: 700,
            color: "var(--color-text-primary)",
            letterSpacing: "-0.02em",
          }}
        >
          {builder.name}
        </span>
        <span
          style={{
            display: "block",
            marginTop: 3,
            fontSize: 12,
            lineHeight: 1.5,
            color: "var(--color-text-secondary)",
          }}
        >
          {builder.desc}
        </span>
      </span>

      {planned ? (
        <span
          style={{
            flexShrink: 0,
            padding: "3px 9px",
            borderRadius: 999,
            fontSize: 10.5,
            fontWeight: 700,
            color: "var(--color-text-muted)",
            background: "var(--color-card)",
            border: "1px solid var(--color-border)",
          }}
        >
          예정
        </span>
      ) : (
        <span style={{ flexShrink: 0, color: "var(--color-text-muted)" }}>
          <BuilderIcon name="chevron" size={18} />
        </span>
      )}
    </button>
  );
}

export default function HomePage({ onOpen }) {
  const live = countBuilders("live");
  const planned = countBuilders("planned");

  return (
    <div style={{ height: "100%", display: "flex", background: "var(--color-surface)" }}>
      {/* 사이드바 — 브랜드와 현황 */}
      <aside
        style={{
          width: 264,
          flexShrink: 0,
          background: "var(--color-card)",
          borderRight: "1px solid var(--color-border)",
          padding: "28px 24px",
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        <div style={{ color: "#5F0080" }}>
          <KurlyLogo height={24} />
        </div>

        <div>
          <div
            style={{
              fontSize: 17,
              fontWeight: 800,
              lineHeight: 1.35,
              letterSpacing: "-0.03em",
              color: "var(--color-text-primary)",
            }}
          >
            마케팅디자인
            <br />
            운영 빌더
          </div>
          <div style={{ marginTop: 7, fontSize: 11.5, color: "var(--color-text-muted)" }}>
            프로모션 소재 생성 도구
          </div>
        </div>

        <div
          style={{
            borderTop: "1px solid var(--color-border)",
            paddingTop: 18,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <CountRow label="활성 빌더" value={live} tone="live" />
          {planned > 0 && <CountRow label="준비 중" value={planned} />}
        </div>

        <div style={{ flex: 1 }} />

        <div style={{ fontSize: 10.5, lineHeight: 1.7, color: "var(--color-text-muted)" }}>
          컬리 마케팅디자인팀
          <br />
          Powered by Claude
        </div>
      </aside>

      {/* 빌더 목록 */}
      <main style={{ flex: 1, minWidth: 0, overflowY: "auto" }}>
        <div
          style={{
            maxWidth: 760,
            margin: "0 auto",
            padding: "36px 24px 56px",
            display: "flex",
            flexDirection: "column",
            gap: 34,
          }}
        >
          {BUILDER_GROUPS.map((group) => (
            <section key={group.id}>
              <h2
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 12,
                  fontSize: 12.5,
                  fontWeight: 700,
                  letterSpacing: "-0.01em",
                  color: "var(--color-text-secondary)",
                }}
              >
                <span style={{ color: "var(--color-primary)" }}>
                  <BuilderIcon name={group.icon} size={16} />
                </span>
                {group.label}
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {group.builders.map((builder) => (
                  <BuilderCard key={builder.id} builder={builder} onOpen={onOpen} />
                ))}
              </div>
            </section>
          ))}

          <p
            style={{
              margin: 0,
              padding: "14px 16px",
              borderRadius: "var(--radius-md)",
              background: "var(--color-card)",
              border: "1px dashed var(--color-border)",
              fontSize: 11.5,
              lineHeight: 1.7,
              color: "var(--color-text-muted)",
            }}
          >
            기획전 빌더 · CRM 소재 빌더처럼 새 지면이 필요해지면 이 목록에 순서대로
            추가됩니다.
          </p>
        </div>
      </main>
    </div>
  );
}
