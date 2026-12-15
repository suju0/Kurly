import { useEffect, useRef, useState } from "react";

/**
 * RegionSelector
 *
 * "남길 영역"을 사각형으로 직접 지정하는 모달.
 * 지정한 영역 밖은 누끼 처리 시 전부 제거되고, 영역 안쪽의 단색 배경만 추가로 지워진다.
 *
 * 좌표는 0~1 정규화 값으로 반환하므로 원본 해상도와 무관하게 재사용할 수 있다.
 */

const MIN_SIZE = 0.05;
const MAX_BOX = { w: 620, h: 440 };

const HANDLES = [
  { id: "nw", x: 0, y: 0, cursor: "nwse-resize" },
  { id: "ne", x: 1, y: 0, cursor: "nesw-resize" },
  { id: "sw", x: 0, y: 1, cursor: "nesw-resize" },
  { id: "se", x: 1, y: 1, cursor: "nwse-resize" },
];

function clampRegion(region) {
  const w = Math.min(1, Math.max(MIN_SIZE, region.w));
  const h = Math.min(1, Math.max(MIN_SIZE, region.h));
  return {
    x: Math.min(1 - w, Math.max(0, region.x)),
    y: Math.min(1 - h, Math.max(0, region.y)),
    w,
    h,
  };
}

const buttonStyle = (variant) => ({
  padding: "8px 16px",
  borderRadius: "var(--radius-md)",
  fontSize: 12,
  fontWeight: 700,
  border: variant === "solid" ? "none" : "1.5px solid var(--color-border)",
  background: variant === "solid" ? "var(--color-primary)" : "var(--color-card)",
  color: variant === "solid" ? "#fff" : "var(--color-text-primary)",
});

export default function RegionSelector({ src, initialRegion, onCancel, onApply }) {
  const [box, setBox] = useState(null);
  const [region, setRegion] = useState(() => clampRegion(initialRegion || { x: 0.08, y: 0.08, w: 0.84, h: 0.84 }));
  const dragRef = useRef(null);
  const boxRef = useRef(null);

  // 이미지를 모달 안에 맞춰 표시할 크기 계산
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(MAX_BOX.w / img.naturalWidth, MAX_BOX.h / img.naturalHeight, 1);
      setBox({ w: img.naturalWidth * ratio, h: img.naturalHeight * ratio });
    };
    img.src = src;
  }, [src]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onCancel();
      if (e.key === "Enter") onApply(region);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onCancel, onApply, region]);

  const toNormalized = (e) => {
    const rect = boxRef.current.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  };

  const beginDrag = (e, kind, handle) => {
    e.preventDefault();
    e.stopPropagation();
    const point = toNormalized(e);
    dragRef.current = { kind, handle, start: point, region };
    if (kind === "new") {
      setRegion(clampRegion({ x: point.x, y: point.y, w: MIN_SIZE, h: MIN_SIZE }));
    }
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag) return;
    const point = toNormalized(e);
    const dx = point.x - drag.start.x;
    const dy = point.y - drag.start.y;

    if (drag.kind === "move") {
      setRegion(clampRegion({ ...drag.region, x: drag.region.x + dx, y: drag.region.y + dy }));
      return;
    }

    if (drag.kind === "new") {
      setRegion(
        clampRegion({
          x: Math.min(drag.start.x, point.x),
          y: Math.min(drag.start.y, point.y),
          w: Math.abs(dx),
          h: Math.abs(dy),
        }),
      );
      return;
    }

    // resize — 잡은 코너의 반대편을 고정
    const r = drag.region;
    const left = drag.handle.includes("w") ? r.x + dx : r.x;
    const top = drag.handle.includes("n") ? r.y + dy : r.y;
    const right = drag.handle.includes("e") ? r.x + r.w + dx : r.x + r.w;
    const bottom = drag.handle.includes("s") ? r.y + r.h + dy : r.y + r.h;

    setRegion(
      clampRegion({
        x: Math.min(left, right),
        y: Math.min(top, bottom),
        w: Math.abs(right - left),
        h: Math.abs(bottom - top),
      }),
    );
  };

  const endDrag = (e) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(17,24,39,0.5)",
        zIndex: 300,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          background: "var(--color-card)",
          borderRadius: "var(--radius-xl)",
          padding: 20,
          boxShadow: "0 16px 48px rgba(0,0,0,0.28)",
          maxWidth: "100%",
        }}
      >
        <div style={{ marginBottom: 4, fontSize: 14, fontWeight: 800, color: "var(--color-text-primary)" }}>
          남길 영역 선택
        </div>
        <div style={{ marginBottom: 14, fontSize: 11, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
          사각형 안쪽만 남기고 밖은 모두 제거합니다. 영역 안에 남은 단색 배경도 함께 지워집니다.
          <br />
          빈 곳을 드래그하면 새로 그리고, 사각형을 끌면 이동, 코너를 끌면 크기가 바뀝니다.
        </div>

        {box ? (
          <div
            ref={boxRef}
            className="preview-checker"
            onPointerDown={(e) => beginDrag(e, "new")}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            style={{
              position: "relative",
              width: box.w,
              height: box.h,
              borderRadius: "var(--radius-md)",
              overflow: "hidden",
              border: "1px solid var(--color-border)",
              touchAction: "none",
              cursor: "crosshair",
            }}
          >
            <img
              src={src}
              alt="영역 선택 대상"
              draggable={false}
              style={{ width: "100%", height: "100%", objectFit: "contain", userSelect: "none", pointerEvents: "none" }}
            />

            {/* 선택 영역 밖 어둡게 */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background: "rgba(17,24,39,0.55)",
                clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 0,
                  ${region.x * 100}% ${region.y * 100}%,
                  ${region.x * 100}% ${(region.y + region.h) * 100}%,
                  ${(region.x + region.w) * 100}% ${(region.y + region.h) * 100}%,
                  ${(region.x + region.w) * 100}% ${region.y * 100}%,
                  ${region.x * 100}% ${region.y * 100}%)`,
              }}
            />

            {/* 선택 사각형 */}
            <div
              onPointerDown={(e) => beginDrag(e, "move")}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              style={{
                position: "absolute",
                left: `${region.x * 100}%`,
                top: `${region.y * 100}%`,
                width: `${region.w * 100}%`,
                height: `${region.h * 100}%`,
                border: "2px solid #8B5CF6",
                boxShadow: "0 0 0 1px rgba(255,255,255,0.6) inset",
                cursor: "move",
                touchAction: "none",
              }}
            >
              {HANDLES.map((handle) => (
                <div
                  key={handle.id}
                  onPointerDown={(e) => beginDrag(e, "resize", handle.id)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  style={{
                    position: "absolute",
                    left: `${handle.x * 100}%`,
                    top: `${handle.y * 100}%`,
                    width: 12,
                    height: 12,
                    marginLeft: handle.x ? -12 : 0,
                    marginTop: handle.y ? -12 : 0,
                    background: "#fff",
                    border: "2px solid #8B5CF6",
                    borderRadius: 2,
                    cursor: handle.cursor,
                    touchAction: "none",
                  }}
                />
              ))}
            </div>
          </div>
        ) : (
          <div
            style={{
              width: MAX_BOX.w,
              height: 220,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--color-text-muted)",
              fontSize: 12,
            }}
          >
            이미지 불러오는 중…
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14 }}>
          <span
            style={{
              fontSize: 10,
              color: "var(--color-text-muted)",
              fontVariantNumeric: "tabular-nums",
              flex: 1,
            }}
          >
            선택 영역 {Math.round(region.w * 100)}% × {Math.round(region.h * 100)}%
          </span>
          <button onClick={() => setRegion({ x: 0, y: 0, w: 1, h: 1 })} style={buttonStyle("outline")}>
            전체 선택
          </button>
          <button onClick={onCancel} style={buttonStyle("outline")}>
            취소
          </button>
          <button onClick={() => onApply(region)} style={buttonStyle("solid")}>
            영역 적용
          </button>
        </div>
      </div>
    </div>
  );
}
