import { ImageResponse } from "next/og";
import { BRAND, MARK_CELLS, MARK_POINTER } from "@/components/shell/Brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the Midpoint mark, full-bleed (iOS rounds the corners itself). */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <svg width="180" height="180" viewBox="0 0 32 32">
        <rect width="32" height="32" fill={BRAND.action} />
        {MARK_CELLS.map((c) => (
          <rect key={c.x} x={c.x} y={c.y} width="4.4" height={c.h} rx="1.2" fill={c.fill} opacity={c.opacity} />
        ))}
        <path d={MARK_POINTER} fill={BRAND.mid} />
      </svg>
    ),
    size,
  );
}
