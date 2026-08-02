import type { Metadata } from "next";
import AccountShell from "./account/account-shell";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://tongxing-social-worker-copilot.qiaodan2024c.chatgpt.site"),
  title: "记案助手｜社工智能协作者",
  description: "从访谈记录到持续跟进，让个案工作更清晰、更从容。",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    title: "记案助手｜社工智能协作者",
    description: "从访谈记录到持续跟进，让个案工作更清晰、更从容。",
    images: [{ url: "/og-jian-zhushou.png", width: 1536, height: 1024, alt: "记案助手社工智能协作者" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "记案助手｜社工智能协作者",
    description: "从访谈记录到持续跟进，让个案工作更清晰、更从容。",
    images: ["/og-jian-zhushou.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body><AccountShell>{children}</AccountShell></body>
    </html>
  );
}
