import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://tongxing-social-worker-copilot.qiaodan2024c.chatgpt.site"),
  title: "同行｜社工工作台",
  description: "为一线社工设计的温暖、专业、低压力智能协作工作台。",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    title: "同行｜社工智能协作者",
    description: "为一线社工设计的温暖、专业、低压力智能协作工作台。",
    images: [{ url: "/og.png", width: 1536, height: 1024, alt: "同行社工智能协作者" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "同行｜社工智能协作者",
    description: "为一线社工设计的温暖、专业、低压力智能协作工作台。",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
