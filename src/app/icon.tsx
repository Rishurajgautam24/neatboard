import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        fontSize: 18,
        background: "#0A0A0A",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#FAFAF5",
        fontFamily: "monospace",
        fontWeight: 700,
      }}
    >
      <span style={{ color: "#FF6B35" }}>E</span>R
    </div>,
    {
      ...size,
    },
  );
}
