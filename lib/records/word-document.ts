import type { RecordDraft } from "@/lib/records/types";

type ZipEntry = { name: string; data: Uint8Array; crc: number; offset: number };

const encoder = new TextEncoder();

function xmlEscape(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function concatBytes(parts: Uint8Array[]) {
  const length = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}

function createStoredZip(files: Array<{ name: string; content: string }>) {
  const localParts: Uint8Array[] = [];
  const entries: ZipEntry[] = [];
  let offset = 0;

  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = encoder.encode(file.content);
    const header = new Uint8Array(30 + name.length);
    const view = new DataView(header.buffer);
    const crc = crc32(data);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 0x0800, true);
    view.setUint16(8, 0, true);
    view.setUint32(14, crc, true);
    view.setUint32(18, data.length, true);
    view.setUint32(22, data.length, true);
    view.setUint16(26, name.length, true);
    header.set(name, 30);
    localParts.push(header, data);
    entries.push({ name: file.name, data, crc, offset });
    offset += header.length + data.length;
  }

  const centralParts = entries.map((entry) => {
    const name = encoder.encode(entry.name);
    const header = new Uint8Array(46 + name.length);
    const view = new DataView(header.buffer);
    view.setUint32(0, 0x02014b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 20, true);
    view.setUint16(8, 0x0800, true);
    view.setUint16(10, 0, true);
    view.setUint32(16, entry.crc, true);
    view.setUint32(20, entry.data.length, true);
    view.setUint32(24, entry.data.length, true);
    view.setUint16(28, name.length, true);
    view.setUint32(42, entry.offset, true);
    header.set(name, 46);
    return header;
  });
  const central = concatBytes(centralParts);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, entries.length, true);
  endView.setUint16(10, entries.length, true);
  endView.setUint32(12, central.length, true);
  endView.setUint32(16, offset, true);
  return concatBytes([...localParts, central, end]);
}

function run(text: string, options: { bold?: boolean; color?: string; size?: number; italic?: boolean } = {}) {
  const properties = [
    '<w:rFonts w:ascii="Arial Unicode MS" w:hAnsi="Arial Unicode MS" w:eastAsia="Arial Unicode MS"/>',
    options.bold ? "<w:b/>" : "",
    options.italic ? "<w:i/>" : "",
    options.color ? `<w:color w:val="${options.color}"/>` : "",
    options.size ? `<w:sz w:val="${options.size}"/><w:szCs w:val="${options.size}"/>` : "",
  ].join("");
  return `<w:r><w:rPr>${properties}</w:rPr><w:t xml:space="preserve">${xmlEscape(text)}</w:t></w:r>`;
}

function paragraph(
  text: string,
  options: {
    style?: string;
    bold?: boolean;
    color?: string;
    size?: number;
    italic?: boolean;
    bullet?: boolean;
    before?: number;
    after?: number;
    shade?: string;
    leftBorder?: string;
  } = {},
) {
  const properties = [
    options.style ? `<w:pStyle w:val="${options.style}"/>` : "",
    options.bullet ? '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>' : "",
    `<w:spacing w:before="${options.before ?? 0}" w:after="${options.after ?? 120}" w:line="300" w:lineRule="auto"/>`,
    options.shade ? `<w:shd w:val="clear" w:color="auto" w:fill="${options.shade}"/>` : "",
    options.leftBorder
      ? `<w:pBdr><w:left w:val="single" w:sz="18" w:space="10" w:color="${options.leftBorder}"/></w:pBdr>`
      : "",
  ].join("");
  return `<w:p><w:pPr>${properties}</w:pPr>${run(text, options)}</w:p>`;
}

function section(title: string, items: string[]) {
  return [
    paragraph(title, { style: "Heading1" }),
    ...(items.length > 0
      ? items.map((item) => paragraph(item, { style: "ListParagraph", bullet: true }))
      : [paragraph("访谈中未明确提及", { color: "7E857A", italic: true })]),
  ].join("");
}

function documentXml(sourceFile: string, draft: RecordDraft) {
  const assessment = draft.riskAssessment;
  const supervision = draft.supervisionAdvice;
  const indicatorBlocks = assessment.indicators.flatMap((indicator) => [
    paragraph(`${indicator.title}｜${indicator.priority === "immediate" ? "立即复核" : indicator.priority === "priority" ? "优先复核" : "常规核实"}`, {
      style: "Heading2",
      color: indicator.priority === "immediate" ? "9B1C1C" : "4F6847",
    }),
    paragraph(`原文证据：${indicator.evidence}`, { shade: "F8F1E7", leftBorder: "B98B72" }),
    paragraph(`为何提示：${indicator.reason}`),
    paragraph(`建议动作：${indicator.action}`),
  ]);
  const scaleBlocks = assessment.suggestedAssessments.flatMap((scale) => [
    paragraph(`${scale.abbreviation}｜${scale.name}（${scale.scaleId}）`, { style: "Heading2" }),
    paragraph(`适用人群：${scale.population}；评估领域：${scale.domain}`),
    paragraph(`推荐理由：${scale.reason}`),
    paragraph(`施测方式：${scale.administration}`),
    paragraph(`AI边界：${scale.aiBoundary}`, { shade: "EEF3E9", leftBorder: "718B60" }),
    paragraph(`中文与本土化：${scale.localization}`),
    paragraph(`官方来源：${scale.officialUrl}`, { color: "4F6847", size: 20 }),
  ]);
  const supervisionBlocks = supervision ? [
    ...supervision.answer.split(/\n+/).map((line) => line.trim()).filter(Boolean).map((line) => paragraph(line)),
    paragraph("本次检索来源", { style: "Heading2" }),
    ...(supervision.sources.length > 0
      ? supervision.sources.map((source) => paragraph(`[${source.id}] ${source.citation}${source.url ? `｜${source.url}` : ""}`, { style: "ListParagraph", bullet: true, size: 20 }))
      : [paragraph("本次没有取得可直接引用的知识片段。", { color: "7E857A", italic: true })]),
    paragraph(supervision.note, { shade: "EEF3E9", leftBorder: "718B60" }),
  ] : [paragraph("本次未生成AI督导建议，可在督导服务中补充情境后重新检索。", { color: "7E857A", italic: true })];

  const body = [
    paragraph("AI个案记录与分析报告", { style: "Title" }),
    paragraph(draft.caseTitle, { style: "Subtitle" }),
    paragraph(`来源文件：${sourceFile || "未命名访谈记录"}`),
    paragraph(`文档状态：AI草稿 · 待社会工作者核对确认`),
    paragraph(
      "重要说明：本文件由AI根据访谈文字生成，只能作为记录草稿。量表尚未逐题施测，因此本文不生成量表分数、风险等级或诊断。最终判断与签署须由社会工作者完成。",
      { shade: "FBECE7", leftBorder: "B85C4B", bold: true, color: "7A3E34", after: 180 },
    ),
    paragraph("访谈摘要", { style: "Heading1" }),
    paragraph(draft.interviewSummary),
    paragraph("标准化评估与风险提示", { style: "Heading1" }),
    paragraph(`${assessment.summary} 依据：${assessment.catalogName}（核验日期：${assessment.catalogVerifiedOn}）。`, {
      shade: "EEF3E9",
      leftBorder: "718B60",
    }),
    ...(indicatorBlocks.length > 0 ? indicatorBlocks : [paragraph("当前文字中未识别到明确风险线索；这不等同于已完成风险评估。")]),
    paragraph("建议由社工另行施测的量表", { style: "Heading1" }),
    ...(scaleBlocks.length > 0 ? scaleBlocks : [paragraph("未从已确认清单中匹配到需要建议施测的量表。")]),
    ...(assessment.nonScalePrompts.length > 0
      ? [paragraph("非量表核实事项", { style: "Heading1" }), ...assessment.nonScalePrompts.map((item) => paragraph(item, { style: "ListParagraph", bullet: true }))]
      : []),
    paragraph("使用边界", { style: "Heading1" }),
    ...assessment.limitations.map((item) => paragraph(item, { style: "ListParagraph", bullet: true })),
    paragraph("AI督导建议（仅供参考）", { style: "Heading1" }),
    ...supervisionBlocks,
    section("服务对象陈述", draft.clientStatements),
    section("社工观察", draft.socialWorkerObservations),
    section("需要与问题", draft.needs),
    section("优势与资源", draft.strengthsResources),
    section("已采取行动", draft.actionsTaken),
    section("后续计划", draft.nextPlan),
    section("待核实事项", draft.itemsToVerify),
    paragraph("社工核对与签署", { style: "Heading1" }),
    paragraph("核对人：____________________    核对日期：____________________"),
    paragraph("核对结果：□ 已逐项核对并修改    □ 仍需补充访谈    □ 仅保留为教学草稿"),
    paragraph("本教学原型仅使用完全虚构数据。未经社工确认，本文件不得作为正式个案记录。", {
      shade: "F3F0E7",
      color: "6D746B",
      after: 0,
    }),
    '<w:sectPr><w:headerReference w:type="default" r:id="rId4"/><w:footerReference w:type="default" r:id="rId5"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1224" w:right="1224" w:bottom="1224" w:left="1224" w:header="709" w:footer="709"/><w:cols w:space="708"/><w:docGrid w:linePitch="312"/></w:sectPr>',
  ].join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${body}</w:body></w:document>`;
}

function stylesXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial Unicode MS" w:hAnsi="Arial Unicode MS" w:eastAsia="Arial Unicode MS"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:color w:val="293128"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:rPr><w:rFonts w:ascii="Arial Unicode MS" w:hAnsi="Arial Unicode MS" w:eastAsia="Arial Unicode MS"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Subtitle"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="0" w:after="100"/></w:pPr><w:rPr><w:rFonts w:ascii="Arial Unicode MS" w:hAnsi="Arial Unicode MS" w:eastAsia="Arial Unicode MS"/><w:b/><w:color w:val="31422E"/><w:sz w:val="46"/><w:szCs w:val="46"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="0" w:after="240"/></w:pPr><w:rPr><w:rFonts w:ascii="Arial Unicode MS" w:hAnsi="Arial Unicode MS" w:eastAsia="Arial Unicode MS"/><w:color w:val="4F6847"/><w:sz w:val="30"/><w:szCs w:val="30"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="360" w:after="200"/></w:pPr><w:rPr><w:rFonts w:ascii="Arial Unicode MS" w:hAnsi="Arial Unicode MS" w:eastAsia="Arial Unicode MS"/><w:b/><w:color w:val="4F6847"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="280" w:after="140"/></w:pPr><w:rPr><w:rFonts w:ascii="Arial Unicode MS" w:hAnsi="Arial Unicode MS" w:eastAsia="Arial Unicode MS"/><w:b/><w:color w:val="4F6847"/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:left="540" w:hanging="270"/><w:spacing w:after="80" w:line="300" w:lineRule="auto"/></w:pPr></w:style>
</w:styles>`;
}

const numberingXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:tabs><w:tab w:val="num" w:pos="270"/></w:tabs><w:ind w:left="540" w:hanging="270"/></w:pPr><w:rPr><w:rFonts w:ascii="Arial Unicode MS" w:hAnsi="Arial Unicode MS" w:eastAsia="Arial Unicode MS"/></w:rPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;

export function createCaseRecordDocx(sourceFile: string, draft: RecordDraft) {
  const createdAt = new Date().toISOString();
  const files = [
    {
      name: "[Content_Types].xml",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`,
    },
    {
      name: "_rels/.rels",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`,
    },
    { name: "word/document.xml", content: documentXml(sourceFile, draft) },
    { name: "word/styles.xml", content: stylesXml() },
    { name: "word/numbering.xml", content: numberingXml },
    {
      name: "word/settings.xml",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:zoom w:percent="100"/><w:defaultTabStop w:val="720"/><w:characterSpacingControl w:val="doNotCompress"/></w:settings>`,
    },
    {
      name: "word/_rels/document.xml.rels",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/><Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/><Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>`,
    },
    {
      name: "word/header1.xml",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:jc w:val="right"/><w:spacing w:after="0"/></w:pPr>${run("记案助手 · AI草稿（待社工确认）", { color: "7E857A", size: 18 })}</w:p></w:hdr>`,
    },
    {
      name: "word/footer1.xml",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="0"/></w:pPr>${run("记案助手教学原型 · 第 ", { color: "7E857A", size: 18 })}<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>${run(" 页", { color: "7E857A", size: 18 })}</w:p></w:ftr>`,
    },
    {
      name: "docProps/core.xml",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xmlEscape(draft.caseTitle)}</dc:title><dc:subject>AI个案记录与分析报告（待社工确认）</dc:subject><dc:creator>记案助手</dc:creator><cp:lastModifiedBy>记案助手</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">${createdAt}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${createdAt}</dcterms:modified></cp:coreProperties>`,
    },
    {
      name: "docProps/app.xml",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"><Application>记案助手</Application><DocSecurity>0</DocSecurity><ScaleCrop>false</ScaleCrop><Company>教学原型</Company><AppVersion>1.0</AppVersion></Properties>`,
    },
  ];
  return createStoredZip(files);
}
