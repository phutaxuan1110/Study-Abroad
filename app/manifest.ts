import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hải Đăng — Du học có bản đồ",
    short_name: "Hải Đăng",
    description: "Tìm khoá học, trường và trung tâm tư vấn du học đã được xác minh.",
    start_url: "/home",
    display: "standalone",
    background_color: "#F6F5F2",
    theme_color: "#12142B",
    orientation: "portrait",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
