import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const workbookPath = process.argv[2];
if (!workbookPath) throw new Error("Usage: node scripts/inspect-scale-workbook.mjs <workbook.xlsx>");

const input = await FileBlob.load(workbookPath);
const workbook = await SpreadsheetFile.importXlsx(input);

const summary = await workbook.inspect({
  kind: "workbook,sheet,table",
  maxChars: 12_000,
  tableMaxRows: 10,
  tableMaxCols: 12,
  tableMaxCellChars: 160,
});

console.log(summary.ndjson ?? summary);

for (const sheet of workbook.worksheets.items) {
  const used = sheet.getUsedRange(true);
  if (!used) continue;
  const region = await workbook.inspect({
    kind: "region",
    sheetId: sheet.name,
    range: used.address ?? "A1:Z200",
    maxChars: 30_000,
  });
  console.log(`\n--- SHEET: ${sheet.name} ---`);
  console.log(region.ndjson ?? region);
}
