import { ImageResponse } from "next/og";

export const alt = "LVE — Lame Vulnerabilities and Exposures";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#0a0f14",
          color: "#e6edf3",
          fontFamily: "monospace",
          border: "8px solid #3ddcb0",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#fbbf24" }}>ENTERTAINMENT-ONLY · NOT AFFILIATED WITH CVE / NVD / CNVD</div>
        <div style={{ display: "flex", fontSize: 220, fontWeight: 900, color: "#3ddcb0", lineHeight: 1, marginTop: 24 }}>LVE</div>
        <div style={{ display: "flex", fontSize: 48, marginTop: 8 }}>Lame Vulnerabilities and Exposures</div>
        <div style={{ display: "flex", fontSize: 30, color: "#8c9cad", marginTop: 28 }}>
          Default creds, pointless audit findings, baffling vendor replies.
        </div>
      </div>
    ),
    size,
  );
}

export function generateStaticParams() {
  return [{ lang: "zh" }, { lang: "en" }];
}
