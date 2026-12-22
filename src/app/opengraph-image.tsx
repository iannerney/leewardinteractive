import { ImageResponse } from "next/og";

export const alt = "Leeward Interactive: products and software that help you thrive";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share card, generated at build time. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "#eef5fc",
          background: "radial-gradient(120% 100% at 30% 0%, #0d4a7e 0%, #083c6a 40%, #04182c 85%)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
          <div style={{ display: "flex", alignItems: "flex-start" }}>
            <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: 6 }}>LEEWARD</div>
            <div style={{ fontSize: 16, marginLeft: 2, marginTop: 2 }}>™</div>
          </div>
          <div style={{ fontSize: 31, letterSpacing: 9.5, marginTop: 8 }}>INTERACTIVE</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", fontSize: 84, fontWeight: 700, lineHeight: 1.05, letterSpacing: -3 }}>
          We make products and software that help you&nbsp;<span style={{ color: "#7cc4ff" }}>thrive.</span>
        </div>
      </div>
    ),
    size,
  );
}
