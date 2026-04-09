import { PDFParse } from "pdf-parse";
import * as XLSX from "xlsx";

export interface ParsedInfluencer {
  name: string;
  platform?: string;
  followers?: string;
  engagement?: string;
  category?: string;
  contact?: string;
  email?: string;
  phone?: string;
  fee?: string;
  description?: string;
  additionalInfo?: string;
}

const FIELD_PATTERNS: Record<string, RegExp[]> = {
  name: [/이름\s*[:\-]?\s*(.+)/i, /name\s*[:\-]?\s*(.+)/i, /인플루언서\s*[:\-]?\s*(.+)/i, /채널\s*명?\s*[:\-]?\s*(.+)/i],
  platform: [/플랫폼\s*[:\-]?\s*(.+)/i, /platform\s*[:\-]?\s*(.+)/i, /채널\s*[:\-]?\s*(.+)/i, /sns\s*[:\-]?\s*(.+)/i],
  followers: [/팔로워\s*[:\-]?\s*(.+)/i, /followers?\s*[:\-]?\s*(.+)/i, /구독자\s*[:\-]?\s*(.+)/i, /subscriber\s*[:\-]?\s*(.+)/i],
  engagement: [/참여율?\s*[:\-]?\s*(.+)/i, /engagement\s*[:\-]?\s*(.+)/i, /인게이지먼트\s*[:\-]?\s*(.+)/i],
  category: [/카테고리\s*[:\-]?\s*(.+)/i, /category\s*[:\-]?\s*(.+)/i, /분야\s*[:\-]?\s*(.+)/i, /장르\s*[:\-]?\s*(.+)/i],
  contact: [/연락처\s*[:\-]?\s*(.+)/i, /contact\s*[:\-]?\s*(.+)/i, /담당자?\s*[:\-]?\s*(.+)/i],
  email: [/이메일\s*[:\-]?\s*(.+)/i, /e-?mail\s*[:\-]?\s*(.+)/i, /메일\s*[:\-]?\s*(.+)/i],
  phone: [/전화\s*번호?\s*[:\-]?\s*(.+)/i, /phone\s*[:\-]?\s*(.+)/i, /핸드폰\s*[:\-]?\s*(.+)/i, /휴대폰\s*[:\-]?\s*(.+)/i, /tel\s*[:\-]?\s*(.+)/i],
  fee: [/단가\s*[:\-]?\s*(.+)/i, /비용\s*[:\-]?\s*(.+)/i, /fee\s*[:\-]?\s*(.+)/i, /가격\s*[:\-]?\s*(.+)/i, /광고\s*비?\s*[:\-]?\s*(.+)/i],
  description: [/소개\s*[:\-]?\s*(.+)/i, /description\s*[:\-]?\s*(.+)/i, /설명\s*[:\-]?\s*(.+)/i],
};

function extractFieldsFromText(text: string): ParsedInfluencer {
  const result: ParsedInfluencer = { name: "" };
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  for (const [field, patterns] of Object.entries(FIELD_PATTERNS)) {
    for (const pattern of patterns) {
      for (const line of lines) {
        const match = line.match(pattern);
        if (match && match[1]) {
          (result as unknown as Record<string, string>)[field] = match[1].trim();
          break;
        }
      }
      if ((result as unknown as Record<string, string>)[field]) break;
    }
  }

  if (!result.name && lines.length > 0) {
    result.name = lines[0].substring(0, 100);
  }

  const emailRegex = /[\w.-]+@[\w.-]+\.\w+/;
  if (!result.email) {
    for (const line of lines) {
      const emailMatch = line.match(emailRegex);
      if (emailMatch) {
        result.email = emailMatch[0];
        break;
      }
    }
  }

  const phoneRegex = /(\d{2,3}[-.\s]?\d{3,4}[-.\s]?\d{4})/;
  if (!result.phone) {
    for (const line of lines) {
      const phoneMatch = line.match(phoneRegex);
      if (phoneMatch) {
        result.phone = phoneMatch[0];
        break;
      }
    }
  }

  if (!result.additionalInfo) {
    const unmatchedLines = lines.filter((line) => {
      return !Object.values(FIELD_PATTERNS).some((patterns) =>
        patterns.some((p) => p.test(line))
      );
    });
    if (unmatchedLines.length > 0) {
      result.additionalInfo = unmatchedLines.slice(0, 10).join("\n");
    }
  }

  return result;
}

export async function parsePDF(buffer: Buffer): Promise<ParsedInfluencer[]> {
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const textResult = await parser.getText();
    const text = textResult.text || "";

    const sections = text.split(/\n{2,}/).filter((s) => s.trim());

    if (sections.length <= 1) {
      return [extractFieldsFromText(text)];
    }

    const results: ParsedInfluencer[] = [];
    let currentSection = "";

    for (const section of sections) {
      currentSection += section + "\n";
      const extracted = extractFieldsFromText(currentSection);
      if (extracted.name) {
        results.push(extracted);
        currentSection = "";
      }
    }

    if (results.length === 0) {
      return [extractFieldsFromText(text)];
    }

    return results;
  } finally {
    await parser.destroy();
  }
}

export async function parseExcel(buffer: Buffer): Promise<ParsedInfluencer[]> {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const results: ParsedInfluencer[] = [];

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet, {
      defval: "",
    });

    if (rows.length === 0) continue;

    const headerMap: Record<string, string> = {};
    const headers = Object.keys(rows[0]);

    for (const header of headers) {
      const lowerHeader = header.toLowerCase().trim();
      if (
        lowerHeader.includes("이름") ||
        lowerHeader.includes("name") ||
        lowerHeader.includes("채널")
      )
        headerMap[header] = "name";
      else if (
        lowerHeader.includes("플랫폼") ||
        lowerHeader.includes("platform") ||
        lowerHeader.includes("sns")
      )
        headerMap[header] = "platform";
      else if (
        lowerHeader.includes("팔로워") ||
        lowerHeader.includes("follower") ||
        lowerHeader.includes("구독자")
      )
        headerMap[header] = "followers";
      else if (
        lowerHeader.includes("참여") ||
        lowerHeader.includes("engagement") ||
        lowerHeader.includes("인게이지")
      )
        headerMap[header] = "engagement";
      else if (
        lowerHeader.includes("카테고리") ||
        lowerHeader.includes("category") ||
        lowerHeader.includes("분야")
      )
        headerMap[header] = "category";
      else if (
        lowerHeader.includes("연락") ||
        lowerHeader.includes("contact") ||
        lowerHeader.includes("담당")
      )
        headerMap[header] = "contact";
      else if (
        lowerHeader.includes("이메일") ||
        lowerHeader.includes("email") ||
        lowerHeader.includes("메일")
      )
        headerMap[header] = "email";
      else if (
        lowerHeader.includes("전화") ||
        lowerHeader.includes("phone") ||
        lowerHeader.includes("핸드폰")
      )
        headerMap[header] = "phone";
      else if (
        lowerHeader.includes("단가") ||
        lowerHeader.includes("fee") ||
        lowerHeader.includes("비용") ||
        lowerHeader.includes("가격")
      )
        headerMap[header] = "fee";
      else if (
        lowerHeader.includes("소개") ||
        lowerHeader.includes("description") ||
        lowerHeader.includes("설명")
      )
        headerMap[header] = "description";
    }

    for (const row of rows) {
      const influencer: ParsedInfluencer = { name: "" };
      const unmapped: string[] = [];

      for (const [originalHeader, value] of Object.entries(row)) {
        const mappedField = headerMap[originalHeader];
        if (mappedField) {
          (influencer as unknown as Record<string, string>)[mappedField] = String(
            value
          ).trim();
        } else if (String(value).trim()) {
          unmapped.push(`${originalHeader}: ${String(value).trim()}`);
        }
      }

      if (unmapped.length > 0) {
        influencer.additionalInfo = unmapped.join("\n");
      }

      if (!influencer.name) {
        const firstValue = Object.values(row).find(
          (v) => String(v).trim() !== ""
        );
        if (firstValue) influencer.name = String(firstValue).trim();
      }

      if (influencer.name) {
        results.push(influencer);
      }
    }
  }

  return results;
}

export async function parsePPTX(buffer: Buffer): Promise<ParsedInfluencer[]> {
  const JSZip = (await import("jszip")).default;
  const zip = await JSZip.loadAsync(buffer);

  const texts: string[] = [];

  const slideFiles = Object.keys(zip.files)
    .filter((name) => name.match(/ppt\/slides\/slide\d+\.xml/))
    .sort();

  for (const slideFile of slideFiles) {
    const content = await zip.files[slideFile].async("string");
    const textContent = content
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (textContent) {
      texts.push(textContent);
    }
  }

  const fullText = texts.join("\n\n");

  if (!fullText.trim()) {
    return [{ name: "알 수 없음 (빈 PPT)" }];
  }

  const results: ParsedInfluencer[] = [];

  for (const slideText of texts) {
    if (slideText.trim().length > 20) {
      const extracted = extractFieldsFromText(slideText);
      if (extracted.name) {
        results.push(extracted);
      }
    }
  }

  if (results.length === 0) {
    return [extractFieldsFromText(fullText)];
  }

  return results;
}

export async function parseFile(
  buffer: Buffer,
  fileType: string
): Promise<ParsedInfluencer[]> {
  switch (fileType) {
    case "application/pdf":
      return parsePDF(buffer);
    case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
    case "application/vnd.ms-excel":
      return parseExcel(buffer);
    case "application/vnd.openxmlformats-officedocument.presentationml.presentation":
    case "application/vnd.ms-powerpoint":
      return parsePPTX(buffer);
    default:
      throw new Error(`지원하지 않는 파일 형식입니다: ${fileType}`);
  }
}
