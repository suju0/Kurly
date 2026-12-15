export default function GenerationHistory({ history, onDownload, onRestore, onClear }) {
  return (
    <div
      style={{
        height: "var(--history-height)",
        background: "var(--color-card)",
        borderTop: "1px solid var(--color-border)",
        padding: "14px 20px",
        overflowY: "auto",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <div className="ty-label1" style={{ fontWeight: "var(--font-weight-bold)", color: "var(--color-text-primary)" }}>
          생성 히스토리
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 11, color: "var(--color-text-muted)" }}>{history.length}건</span>
          {history.length > 0 && (
            <button
              onClick={onClear}
              style={{
                background: "none",
                border: "none",
                color: "var(--color-text-muted)",
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              전체 삭제
            </button>
          )}
        </div>
      </div>

      {history.length === 0 ? (
        <div
          style={{
            padding: 24,
            textAlign: "center",
            color: "var(--color-text-muted)",
            fontSize: 12,
            background: "var(--color-surface)",
            borderRadius: "var(--radius-md)",
          }}
        >
          아직 생성된 배너가 없습니다. 설정 후 "생성 + 다운로드"를 눌러주세요.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {history.map((h, i) => (
            <div
              key={h.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "8px 12px",
                background: i === 0 ? "var(--color-primary-light)" : "var(--color-surface)",
                borderRadius: "var(--radius-md)",
                fontSize: 12,
              }}
            >
              {h.thumb ? (
                <img
                  src={h.thumb}
                  alt=""
                  style={{
                    width: 54,
                    height: 34,
                    objectFit: "cover",
                    borderRadius: 4,
                    border: "1px solid var(--color-border)",
                    flexShrink: 0,
                    background: "#fff",
                  }}
                />
              ) : (
                <div style={{ width: 54, height: 34, borderRadius: 4, background: "#E5E7EB", flexShrink: 0 }} />
              )}

              <span
                style={{
                  color: "var(--color-primary)",
                  fontWeight: 700,
                  fontSize: 10,
                  width: 40,
                  flexShrink: 0,
                }}
              >
                {h.time}
              </span>

              <span
                style={{
                  fontWeight: 600,
                  color: "var(--color-text-primary)",
                  flex: 1,
                  minWidth: 80,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
                title={h.filename}
              >
                {h.title}
              </span>

              {[h.sizeLabel, h.layoutName, h.themeName, `${h.format.toUpperCase()} ${h.scale}x`].map((tag, idx) => (
                <span
                  key={idx}
                  style={{
                    padding: "3px 8px",
                    background: "var(--color-tag-bg)",
                    borderRadius: 4,
                    fontSize: 10,
                    color: "var(--color-text-secondary)",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}
                >
                  {tag}
                </span>
              ))}

              <button
                onClick={() => onRestore?.(h)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--color-text-secondary)",
                  fontSize: 11,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                }}
                title="이 배너의 설정을 다시 불러옵니다"
              >
                설정 복원
              </button>
              <button
                onClick={() => onDownload?.(h)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--color-primary)",
                  fontSize: 11,
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                }}
              >
                다운로드
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
