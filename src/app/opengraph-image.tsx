import { ImageResponse } from "next/og";

export const alt = "ForgeKit: Developer Utility APIs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 64,
          background: "#140400",
          color: "#fffbf5",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginBottom: 32,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 10,
              background: "#1a0800",
              border: "1px solid #5c3a20",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 700,
              color: "#ff4801",
            }}
          >
            F
          </div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: -0.5 }}>
            ForgeKit
          </div>
        </div>
        <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.15, maxWidth: 900 }}>
          Developer utility APIs
        </div>
        <div
          style={{
            fontSize: 26,
            marginTop: 24,
            opacity: 0.7,
            maxWidth: 800,
            lineHeight: 1.4,
          }}
        >
          Screenshots, PDFs, OG images, and QR codes. One credit pool.
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 120,
            width: 4,
            height: 80,
            background: "#ff4801",
          }}
        />
      </div>
    ),
    { ...size },
  );
}
