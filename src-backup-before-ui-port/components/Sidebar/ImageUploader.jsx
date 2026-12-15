import { useRef, useState } from "react";

import SidebarSection from "../ui/SidebarSection";
import Toggle from "../ui/Toggle";
import RegionSelector from "../Image/RegionSelector";
import { BG_PROVIDERS } from "../../lib/removeBackground";

const FIT_OPTIONS = [
  { id: "cover", label: "꽉 채우기", desc: "캔버스를 가득 채우고 넘치는 부분은 잘림 (사진 배경)" },
  { id: "contain", label: "전체 보기", desc: "이미지 전체가 보이도록 축소 (누끼 상품컷)" },
];

const labelStyle = {
  fontSize: 11,
  fontWeight: 600,
  color: "var(--color-text-secondary)",
  marginBottom: 4,
  display: "block",
};

const miniButton = (active) => ({
  flex: 1,
  padding: "6px 8px",
  borderRadius: 6,
  border: active ? "1.5px solid var(--color-primary)" : "1.5px solid var(--color-border)",
  background: active ? "var(--color-primary-light)" : "var(--color-card)",
  color: active ? "var(--color-primary)" : "var(--color-text-secondary)",
  fontSize: 11,
  fontWeight: 700,
});

const outlineButton = {
  width: "100%",
  padding: "8px 12px",
  borderRadius: "var(--radius-md)",
  border: "1.5px solid var(--color-border)",
  background: "var(--color-card)",
  color: "var(--color-text-primary)",
  fontSize: 11,
  fontWeight: 700,
  marginBottom: 8,
};

export default function ImageUploader({
  image,
  onUpload,
  onChange,
  onRemoveBackground,
  onRevertCutout,
  onClear,
  provider,
  onProviderChange,
  status,
}) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);

  const pickFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    onUpload(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    pickFile(e.dataTransfer.files?.[0]);
  };

  const activeProvider = BG_PROVIDERS.find((p) => p.id === provider);
  const running = status?.running;
  const region = image?.region;

  return (
    <SidebarSection title="배경 이미지">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          pickFile(e.target.files?.[0]);
          e.target.value = "";
        }}
        style={{ display: "none" }}
      />

      {!image?.src ? (
        <button
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          style={{
            width: "100%",
            padding: "22px 12px",
            borderRadius: "var(--radius-md)",
            border: `2px dashed ${dragOver ? "var(--color-primary)" : "var(--color-border)"}`,
            background: dragOver ? "var(--color-primary-light)" : "#FAFAFB",
            color: "var(--color-text-secondary)",
            fontSize: 12,
            lineHeight: 1.6,
            fontWeight: 600,
          }}
        >
          <div style={{ fontSize: 20, marginBottom: 6 }}>+</div>
          이미지를 드래그하거나 클릭해 업로드
          <div style={{ fontSize: 10, color: "var(--color-text-muted)", fontWeight: 500, marginTop: 4 }}>
            PNG · JPG · WEBP
          </div>
        </button>
      ) : (
        <>
          {/* 미리보기 */}
          <div
            className="preview-checker"
            style={{
              position: "relative",
              width: "100%",
              height: 110,
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--color-border)",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 8,
            }}
          >
            <img
              src={image.useCutout && image.cutoutSrc ? image.cutoutSrc : image.src}
              alt={image.name}
              style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
            />
            {image.cutoutSrc && (
              <span
                style={{
                  position: "absolute",
                  top: 6,
                  left: 6,
                  padding: "2px 7px",
                  borderRadius: 4,
                  background: image.useCutout ? "var(--color-success)" : "rgba(17,24,39,0.6)",
                  color: "#fff",
                  fontSize: 9,
                  fontWeight: 800,
                }}
              >
                {image.useCutout ? "누끼 적용" : "원본 표시 중"}
              </span>
            )}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 8,
              fontSize: 10,
              color: "var(--color-text-muted)",
              marginBottom: 10,
            }}
          >
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {image.name}
            </span>
            <button
              onClick={onClear}
              style={{
                background: "none",
                border: "none",
                color: "var(--color-text-secondary)",
                fontSize: 10,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              제거
            </button>
          </div>

          {/* 누끼 */}
          <label style={labelStyle}>배경 제거 방식</label>
          <select
            value={provider}
            onChange={(e) => onProviderChange(e.target.value)}
            style={{
              width: "100%",
              padding: "7px 8px",
              borderRadius: "var(--radius-sm)",
              border: "1.5px solid var(--color-border)",
              fontSize: 11,
              background: "var(--color-card)",
              marginBottom: 4,
            }}
          >
            {BG_PROVIDERS.map((p) => (
              <option key={p.id} value={p.id} disabled={!p.available()}>
                {p.name} — {p.desc}
                {p.available() ? "" : " (미설정)"}
              </option>
            ))}
          </select>
          <div style={{ fontSize: 10, color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: 8 }}>
            {activeProvider?.hint}
          </div>

          {provider === "region" && (
            <>
              <button onClick={() => setRegionOpen(true)} style={outlineButton}>
                {region ? "남길 영역 다시 선택" : "남길 영역 선택"}
              </button>
              <div
                style={{
                  fontSize: 10,
                  color: region ? "var(--color-primary)" : "var(--color-text-muted)",
                  fontWeight: region ? 700 : 500,
                  marginTop: -4,
                  marginBottom: 8,
                  lineHeight: 1.5,
                }}
              >
                {region
                  ? `선택됨 · ${Math.round(region.w * 100)}% × ${Math.round(region.h * 100)}%`
                  : "선택하지 않으면 이미지 전체를 대상으로 테두리 배경만 제거합니다."}
              </div>
            </>
          )}

          <button
            onClick={onRemoveBackground}
            disabled={running}
            style={{
              width: "100%",
              padding: "9px 12px",
              borderRadius: "var(--radius-md)",
              border: "none",
              background: running ? "var(--color-border)" : "var(--color-primary)",
              color: running ? "var(--color-text-secondary)" : "#fff",
              fontSize: 12,
              fontWeight: 700,
              marginBottom: 8,
              cursor: running ? "wait" : "pointer",
            }}
          >
            {running ? `${status.label}…` : image.cutoutSrc ? "배경 다시 제거" : "배경 제거 실행"}
          </button>

          {running && (
            <div
              style={{
                height: 4,
                background: "var(--color-border)",
                borderRadius: 2,
                overflow: "hidden",
                marginBottom: 8,
              }}
            >
              <div
                style={{
                  width: `${Math.round((status.ratio || 0) * 100)}%`,
                  height: "100%",
                  background: "var(--color-primary)",
                  transition: "width 0.2s",
                }}
              />
            </div>
          )}

          {image.cutoutSrc && (
            <button onClick={onRevertCutout} style={outlineButton}>
              누끼 취소 (원본으로 되돌리기)
            </button>
          )}

          {status?.error && (
            <div
              style={{
                padding: "7px 9px",
                borderRadius: 6,
                background: "#FEF2F2",
                color: "#B91C1C",
                fontSize: 10,
                lineHeight: 1.5,
                marginBottom: 8,
              }}
            >
              {status.error}
            </div>
          )}
          {status?.warning && !status?.error && (
            <div
              style={{
                padding: "7px 9px",
                borderRadius: 6,
                background: "#FFFBEB",
                color: "#92400E",
                fontSize: 10,
                lineHeight: 1.5,
                marginBottom: 8,
              }}
            >
              {status.warning}
            </div>
          )}

          {image.cutoutSrc && (
            <Toggle
              checked={Boolean(image.useCutout)}
              onChange={() => onChange({ useCutout: !image.useCutout })}
              label="누끼 이미지 사용"
            />
          )}

          {/* 배치 옵션 */}
          <div style={{ marginTop: 10 }}>
            <label style={labelStyle}>배경 채우기</label>
            <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
              {FIT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => onChange({ fit: opt.id })}
                  title={opt.desc}
                  style={miniButton((image.fit || "cover") === opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div style={{ fontSize: 10, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
              위치·크기 조정과 배경 확장은 아래 "이미지 조정" 섹션에서 합니다.
              이미지는 레이아웃과 무관하게 항상 배경으로 합성됩니다.
            </div>
          </div>
        </>
      )}

      {regionOpen && (
        <RegionSelector
          src={image.src}
          initialRegion={region}
          onCancel={() => setRegionOpen(false)}
          onApply={(next) => {
            onChange({ region: next });
            setRegionOpen(false);
          }}
        />
      )}
    </SidebarSection>
  );
}
