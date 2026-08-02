import fs from "node:fs/promises";
import path from "node:path";

const projectRoot = process.cwd();
const storePath = path.join(projectRoot, "knowledge", "local-vector-store.json");

async function loadLocalEnv() {
  for (const filename of [".env.local", ".env"]) {
    try {
      const text = await fs.readFile(path.join(projectRoot, filename), "utf8");
      for (const line of text.split(/\r?\n/)) {
        const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
        if (!match || process.env[match[1]]) continue;
        process.env[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, "");
      }
    } catch {
      // Environment file is optional.
    }
  }
}

await loadLocalEnv();

try {
  const store = JSON.parse(await fs.readFile(storePath, "utf8"));
  const stats = await fs.stat(storePath);
  console.log("本地向量库状态：已就绪");
  console.log(`检索引擎：${store.engine}`);
  console.log(`资料数量：${store.sourceCount}`);
  console.log(`知识片段：${store.chunkCount}`);
  console.log(`索引大小：${Math.ceil(stats.size / 1024)} KB`);
  console.log(`资料核验日期：${store.verifiedOn}`);
  console.log(`DeepSeek API：${process.env.DEEPSEEK_API_KEY ? "已配置" : "尚未配置"}`);
  console.log(`回答模型：${process.env.DEEPSEEK_MODEL || "deepseek-v4-flash"}`);
} catch {
  console.error("本地向量库尚未生成。请先运行 npm run rag:sync。");
  process.exitCode = 1;
}
