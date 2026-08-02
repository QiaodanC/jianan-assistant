import { getRagConfig } from "@/lib/rag/config";
import { localVectorStatus } from "@/lib/rag/local-vector-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await getRagConfig();
  const isRagConnected = localVectorStatus.isReady && config.isConfigured;

  return Response.json({
    mode: isRagConnected ? "rag" : localVectorStatus.isReady ? "local_retrieval" : "catalog_demo",
    label: isRagConnected
      ? "DeepSeek RAG 已连接"
      : localVectorStatus.isReady
        ? "本地向量库已就绪"
        : "资料目录演示",
    provider: config.provider,
    sourceCount: localVectorStatus.sourceCount,
    chunkCount: localVectorStatus.chunkCount,
    verifiedOn: localVectorStatus.verifiedOn,
    model: config.isConfigured ? config.model : null,
    indexEngine: localVectorStatus.engine,
    deepSeekConfigured: config.isConfigured,
  });
}
