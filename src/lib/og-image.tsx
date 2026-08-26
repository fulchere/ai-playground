import { ImageResponse } from "@vercel/og";

type OgImageProps = {
  title: string;
  description?: string;
  template: "default" | "gradient" | "minimal";
  watermark?: boolean;
};

export function renderOgImage({
  title,
  description,
  template,
  watermark,
}: OgImageProps) {
  const bg =
    template === "gradient"
      ? "linear-gradient(135deg, #18181b 0%, #431407 100%)"
      : template === "minimal"
        ? "#fafafa"
        : "#18181b";
  const fg = template === "minimal" ? "#18181b" : "#fafafa";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 60,
          background: bg,
          color: fg,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.2 }}>
          {title}
        </div>
        {description ? (
          <div style={{ fontSize: 28, marginTop: 20, opacity: 0.8 }}>
            {description}
          </div>
        ) : null}
        {watermark ? (
          <div
            style={{
              position: "absolute",
              bottom: 30,
              right: 40,
              fontSize: 18,
              opacity: 0.5,
            }}
          >
            Made with ForgeKit
          </div>
        ) : null}
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
