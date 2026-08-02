import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { assessInterviewAgainstConfirmedScales } from "../lib/scales/confirmed-demo-scales.ts";

const inputPath = process.argv[2];
const outputPath = process.argv[3];
if (!inputPath || !outputPath) {
  throw new Error("Usage: node scripts/generate-word-verification.mjs <draft.json> <output.docx>");
}

const payload = JSON.parse(await readFile(inputPath, "utf8"));
const draft = payload.draft;
const evidenceText = [
  draft.interviewSummary,
  ...draft.clientStatements,
  ...draft.socialWorkerObservations,
  ...draft.needs,
  ...draft.itemsToVerify,
].join("。\n");
draft.riskAssessment = assessInterviewAgainstConfirmedScales(evidenceText);
draft.riskReviewRequired = draft.riskAssessment.status === "human_review_required";

const workerUrl = new URL("../dist/server/index.js", import.meta.url);
workerUrl.searchParams.set("verify", `${process.pid}-${Date.now()}`);
const { default: worker } = await import(workerUrl.href);
const response = await worker.fetch(
  new Request("http://localhost/api/records/download", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sourceFile: payload.sourceFile, draft }),
  }),
  { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
  { waitUntil() {}, passThroughOnException() {} },
);

if (!response.ok) throw new Error(`Word generation failed: ${response.status} ${await response.text()}`);
await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, new Uint8Array(await response.arrayBuffer()));
console.log(outputPath);
