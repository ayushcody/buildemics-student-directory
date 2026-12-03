import { ImageResponse } from "next/og";
import { getProfile, isPublic, publicView } from "@/lib/store";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Buildemics student profile";

export default async function Image({ params }) {
  const raw = await getProfile(params.slug); const p = isPublic(raw) ? publicView(raw) : null;
  const name = p?.name || "Buildemics Student Directory";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#F1F5F6", padding: 72, color: "#252829", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 30, fontWeight: 700 }}><div style={{ width: 22, height: 22, background: "#5C1FD0", marginRight: 14 }} />buildemics directory</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {p?.researcher && <div style={{ display: "flex", alignSelf: "flex-start", background: "linear-gradient(90deg,#BA8CEE,#2F1AA3)", color: "white", fontSize: 26, padding: "8px 18px", marginBottom: 28 }}>Buildemics Researcher</div>}
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05 }}>{name}</div>
          {p && <div style={{ fontSize: 38, marginTop: 24, color: "#444", lineHeight: 1.25 }}>{p.headline}</div>}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#5C1FD0" }}>{p ? [p.grade, p.school].filter(Boolean).join(" · ") : ""}</div>
      </div>
    ),
    size
  );
}
