import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PASS ก.พ. — เตรียมสอบอย่างมั่นใจ",
    short_name: "PASS ก.พ.",
    description: "พื้นที่ฝึกสอบภาค ก. ก.พ. พร้อมจับเวลา เฉลย และติดตามผล",
    start_url: "./",
    scope: "./",
    display: "standalone",
    background_color: "#fffdfc",
    theme_color: "#f43f75",
    orientation: "portrait-primary",
    icons: [
      {
        src: "./icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any"
      }
    ]
  };
}
