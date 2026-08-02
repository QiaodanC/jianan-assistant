const DEFAULT_MODEL = "deepseek-v4-flash";
const DEFAULT_BASE_URL = "https://api.deepseek.com";

async function getWorkerEnvironment() {
  try {
    const workersModule = await import("cloudflare:workers");
    return workersModule.env as unknown as Record<string, unknown>;
  } catch {
    return {} as Record<string, unknown>;
  }
}

function readRuntimeValue(name: string, workerEnv: Record<string, unknown>) {
  const workerValue = workerEnv[name];
  if (typeof workerValue === "string" && workerValue.trim()) {
    return workerValue.trim();
  }

  const processValue = process.env[name];
  return processValue?.trim() || undefined;
}

export async function getRagConfig() {
  const workerEnv = await getWorkerEnvironment();
  const apiKey = readRuntimeValue("DEEPSEEK_API_KEY", workerEnv);
  const model = readRuntimeValue("DEEPSEEK_MODEL", workerEnv) ?? DEFAULT_MODEL;
  const baseUrl = (readRuntimeValue("DEEPSEEK_BASE_URL", workerEnv) ?? DEFAULT_BASE_URL).replace(
    /\/$/,
    "",
  );

  return {
    provider: "deepseek" as const,
    apiKey,
    model,
    baseUrl,
    isConfigured: Boolean(apiKey),
  };
}
