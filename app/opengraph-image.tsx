import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = `${site.name}, ${site.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F7F3EE", position: "relative", fontFamily: "serif" }}>
        <div
          style={{
            position: "absolute",
            right: 90,
            top: 95,
            width: 440,
            height: 440,
            borderRadius: 9999,
            background:
              "radial-gradient(circle at 34% 30%, #ffffff 0%, #ffffff 6%, rgba(255,255,255,0) 22%), radial-gradient(circle at 72% 76%, #DCD5F2 0%, rgba(220,213,242,0) 55%), radial-gradient(circle at 24% 70%, #CFE3D6 0%, rgba(207,227,214,0) 50%), radial-gradient(circle at 76% 24%, #F2D6D9 0%, rgba(242,214,217,0) 55%), radial-gradient(circle at 50% 50%, #D4E6F1 0%, #F4E7C5 100%)",
            boxShadow: "0 40px 80px -30px rgba(31,27,36,0.25)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 72, color: "#1F1B24" }}>
          <div style={{ fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: "#6B6472", marginBottom: 18, fontFamily: "monospace" }}>
            {`${site.title}, ${site.city}`}
          </div>
          <div style={{ fontSize: 150, lineHeight: 0.88, letterSpacing: -6 }}>{site.first}</div>
          <div style={{ fontSize: 150, lineHeight: 0.88, letterSpacing: -6, fontStyle: "italic", paddingLeft: 120 }}>{site.last}</div>
        </div>
      </div>
    ),
    size,
  );
}
