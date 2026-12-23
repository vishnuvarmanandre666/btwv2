import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when a link to the site is shared. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, color: "white", background: "#000" }}>
        <div style={{ display: "flex", fontSize: 48, fontWeight: 700 }}>{site.name}</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 80, fontWeight: 700 }}>
          <div style={{ display: "flex" }}>Websites. Apps.</div>
          <div style={{ display: "flex" }}>AI Automation.</div>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#a9adb6" }}>{`${site.positioning}  ·  ${site.domain}`}</div>
      </div>
    ),
    size,
  );
}
