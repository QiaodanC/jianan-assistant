import { createCaseRecordDocx } from "@/lib/records/word-document";
import type { RecordDraft } from "@/lib/records/types";

export const dynamic = "force-dynamic";

type DownloadBody = { sourceFile?: string; draft?: RecordDraft };

function safeFileName(value: string) {
  return value.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim().slice(0, 80) || "个案记录";
}

export async function POST(request: Request) {
  let body: DownloadBody;
  try {
    body = (await request.json()) as DownloadBody;
  } catch {
    return Response.json({ error: "请求内容不是有效的JSON。" }, { status: 400 });
  }

  if (!body.draft?.caseTitle || !body.draft.interviewSummary || !body.draft.riskAssessment) {
    return Response.json({ error: "个案草稿或风险分析不完整，暂时无法生成Word。" }, { status: 400 });
  }

  const bytes = createCaseRecordDocx(body.sourceFile?.trim() || "未命名访谈记录", body.draft);
  const fileName = `${safeFileName(body.draft.caseTitle)}_AI草稿.docx`;
  return new Response(bytes, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="record-draft.docx"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      "Cache-Control": "no-store",
    },
  });
}
