import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { logo } from "@/content/shots";
import { en } from "@/i18n/en";
import { palette as p } from "@/lib/palette";

export const alt = "Healthy Bites. Chaap straight off the tandoor.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The card WhatsApp shows when someone shares the site. English in every language: the font has no Devanagari. */
export default async function OpenGraphImage() {
  const [font, logoFile] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/bowlby-one.woff")),
    readFile(join(process.cwd(), "public/media/logo.png")),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: p.night,
        color: p.lime,
        fontFamily: "Bowlby",
        textTransform: "uppercase",
        padding: "56px 64px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", fontSize: 70, lineHeight: 0.94 }}>
        {en.hero.lines.map((line) => (
          <span key={line}>{line}</span>
        ))}
        <span style={{ marginTop: 36, fontSize: 27, color: p.cream }}>Nashik · 20 flavours, 6 ways</span>
      </div>
      <div style={{ display: "flex", borderRadius: 32, background: p.cream, padding: 28 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn into a picture, not a page */}
        <img src={`data:image/png;base64,${logoFile.toString("base64")}`} width={logo.width * 0.26} height={logo.height * 0.26} alt="" />
      </div>
    </div>,
    { ...size, fonts: [{ name: "Bowlby", data: font, style: "normal", weight: 400 }] },
  );
}
