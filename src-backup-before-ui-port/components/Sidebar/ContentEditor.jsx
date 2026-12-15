import SidebarSection from "../ui/SidebarSection";

const FIELDS = [
  { key: "eventTag", label: "이벤트 태그", placeholder: "EVENT, SALE, NEW...", type: "input" },
  { key: "titleLead", label: "타이틀 윗줄 (Regular)", placeholder: "컬리와 함께하는", type: "input" },
  { key: "title", label: "메인 타이틀 (Bold)", placeholder: "9월의 결제 혜택", type: "input" },
  { key: "subtitle", label: "서브 카피", placeholder: "혜택 설명 문구", type: "textarea" },
  { key: "discount", label: "할인 정보", placeholder: "UP TO 50% OFF", type: "input" },
  { key: "date", label: "기간", placeholder: "09.01 - 09.07", type: "input" },
  { key: "cta", label: "CTA 문구", placeholder: "지금 바로 가입하고 혜택 받기", type: "input" },
];

const inputStyle = {
  width: "100%",
  padding: "8px 10px",
  borderRadius: "var(--radius-sm)",
  border: "1.5px solid var(--color-border)",
  fontSize: 12,
  fontFamily: "inherit",
  boxSizing: "border-box",
};

export default function ContentEditor({ content, onChange }) {
  return (
    <SidebarSection title="콘텐츠 입력">
      {FIELDS.map((f) => (
        <div key={f.key} style={{ marginBottom: 10 }}>
          <label
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "var(--color-text-secondary)",
              marginBottom: 4,
              display: "block",
            }}
          >
            {f.label}
          </label>
          {f.type === "textarea" ? (
            <textarea
              value={content[f.key]}
              onChange={(e) => onChange(f.key, e.target.value)}
              placeholder={f.placeholder}
              rows={2}
              style={{ ...inputStyle, resize: "vertical", lineHeight: 1.5 }}
            />
          ) : (
            <input
              value={content[f.key]}
              onChange={(e) => onChange(f.key, e.target.value)}
              placeholder={f.placeholder}
              style={inputStyle}
            />
          )}
        </div>
      ))}
    </SidebarSection>
  );
}
