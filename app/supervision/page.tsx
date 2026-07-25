import type { Metadata } from "next";
import SupervisionChat from "./supervision-chat";

export const metadata: Metadata = {
  title: "督导服务｜记案助手",
  description: "基于社会工作专业资料的即时督导问答服务。",
};

export default function SupervisionPage() {
  return <SupervisionChat />;
}
