import type { QuizReport } from '../services/reportsService';

export interface PdfCandidateInfo {
  name: string;
  email: string;
}

const PAGE_W = 595.28; // A4 width in pt
const PAGE_H = 841.89; // A4 height in pt
const MARGIN_X = 42;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const FOOTER_Y = 30;
const BOTTOM_LIMIT = 56;

function sanitizePdfText(input: string): string {
  return (input || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapePdfString(text: string): string {
  return sanitizePdfText(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxWidthPt: number, fontSize: number, bold = false): string[] {
  const clean = sanitizePdfText(text);
  if (!clean) return [''];
  const avgCharWidth = fontSize * (bold ? 0.55 : 0.50);
  const maxChars = Math.max(12, Math.floor(maxWidthPt / avgCharWidth));
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function rgbFill(r: number, g: number, b: number): string {
  return `${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} rg`;
}

function rgbStroke(r: number, g: number, b: number): string {
  return `${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} RG`;
}

function drawRect(x: number, yBottom: number, w: number, h: number, fillRgb?: [number, number, number], strokeRgb?: [number, number, number], lineWidth = 0.8): string {
  const ops: string[] = [];
  if (fillRgb) ops.push(rgbFill(...fillRgb));
  if (strokeRgb) {
    ops.push(`${lineWidth} w`);
    ops.push(rgbStroke(...strokeRgb));
  }
  ops.push(`${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re`);
  if (fillRgb && strokeRgb) ops.push('B');
  else if (fillRgb) ops.push('f');
  else ops.push('S');
  return ops.join('\n');
}

function drawText(
  text: string,
  x: number,
  yBaseline: number,
  fontSize: number,
  colorRgb: [number, number, number],
  bold = false
): string {
  const fontKey = bold ? '/F2' : '/F1';
  return [
    'BT',
    `${fontKey} ${fontSize.toFixed(1)} Tf`,
    rgbFill(...colorRgb),
    `1 0 0 1 ${x.toFixed(2)} ${yBaseline.toFixed(2)} Tm`,
    `(${escapePdfString(text)}) Tj`,
    'ET',
  ].join('\n');
}

function drawCircle(cx: number, cy: number, r: number, fillRgb: [number, number, number]): string {
  const k = 0.5522847498 * r;
  return [
    rgbFill(...fillRgb),
    `${(cx + r).toFixed(2)} ${cy.toFixed(2)} m`,
    `${(cx + r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx + k).toFixed(2)} ${(cy + r).toFixed(2)} ${cx.toFixed(2)} ${(cy + r).toFixed(2)} c`,
    `${(cx - k).toFixed(2)} ${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx - r).toFixed(2)} ${cy.toFixed(2)} c`,
    `${(cx - r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx - k).toFixed(2)} ${(cy - r).toFixed(2)} ${cx.toFixed(2)} ${(cy - r).toFixed(2)} c`,
    `${(cx + k).toFixed(2)} ${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)} c`,
    'f',
  ].join('\n');
}

function formatDateForPdf(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export function buildQuizReportPdfBlob(report: QuizReport, candidate: PdfCandidateInfo): Blob {
  const pages: string[][] = [[]];
  let pageIdx = 0;
  let cursorY = PAGE_H - 42;

  const pushOp = (op: string) => {
    pages[pageIdx].push(op);
  };

  const newPage = () => {
    pages.push([]);
    pageIdx += 1;
    cursorY = PAGE_H - 48;
    // Subtle continuation header
    pushOp(drawText(`DrugTrek Assessment Report - ${report.drug_name} (${report.set_label})`, MARGIN_X, PAGE_H - 28, 8.5, [100, 116, 139], true));
    pushOp(drawRect(MARGIN_X, PAGE_H - 34, CONTENT_W, 0.5, [226, 235, 233]));
  };

  const ensureSpace = (neededHeight: number) => {
    if (cursorY - neededHeight < BOTTOM_LIMIT) {
      newPage();
    }
  };

  // =========================================================================
  // 1. BRANDED HEADER (Top-left DrugTrek logo + Top-right Candidate badge)
  // =========================================================================
  const headerH = 66;
  const headerBottom = cursorY - headerH;
  pushOp(drawRect(MARGIN_X, headerBottom, CONTENT_W, headerH, [244, 247, 245], [209, 226, 223], 0.8));

  // Top-left DrugTrek Logo Badge
  pushOp(drawRect(MARGIN_X + 14, headerBottom + 16, 34, 34, [22, 125, 120]));
  pushOp(drawText('DT', MARGIN_X + 21, headerBottom + 27, 13, [255, 255, 255], true));
  pushOp(drawText('DrugTrek', MARGIN_X + 58, headerBottom + 37, 16, [22, 125, 120], true));
  pushOp(drawText('CLINICAL ASSESSMENT REPORT', MARGIN_X + 58, headerBottom + 21, 8, [71, 85, 105], true));

  // Top-right Candidate Badge
  const candName = sanitizePdfText(candidate.name || 'Candidate');
  const candEmail = sanitizePdfText(candidate.email || '');
  const candInitial = (candName.charAt(0) || 'C').toUpperCase();
  const badgeW = 215;
  const badgeH = 44;
  const badgeX = MARGIN_X + CONTENT_W - badgeW - 12;
  const badgeY = headerBottom + 11;

  pushOp(drawRect(badgeX, badgeY, badgeW, badgeH, [255, 255, 255], [203, 224, 220], 0.8));
  pushOp(drawCircle(badgeX + 22, badgeY + 22, 13, [22, 125, 120]));
  pushOp(drawText(candInitial, badgeX + 17.5, badgeY + 17.5, 12, [255, 255, 255], true));

  const displayName = candName.length > 26 ? `${candName.slice(0, 23)}...` : candName;
  const displayEmail = candEmail.length > 30 ? `${candEmail.slice(0, 27)}...` : candEmail;
  pushOp(drawText(displayName, badgeX + 42, badgeY + 25, 9.5, [30, 41, 59], true));
  if (displayEmail) {
    pushOp(drawText(displayEmail, badgeX + 42, badgeY + 12, 8, [100, 116, 139], false));
  }

  cursorY = headerBottom - 16;

  // =========================================================================
  // 2. ATTEMPT SUMMARY CARD
  // =========================================================================
  const summaryH = 92;
  const summaryBottom = cursorY - summaryH;
  pushOp(drawRect(MARGIN_X, summaryBottom, CONTENT_W, summaryH, [255, 255, 255], [209, 226, 223], 1));
  pushOp(drawRect(MARGIN_X, summaryBottom, 5, summaryH, [22, 125, 120]));

  pushOp(drawText(`${report.drug_name} - ${report.set_label}`, MARGIN_X + 18, summaryBottom + 66, 15, [30, 41, 59], true));

  // Status pill
  const statusBg: [number, number, number] = report.passed ? [220, 252, 231] : [254, 243, 199];
  const statusFg: [number, number, number] = report.passed ? [22, 101, 52] : [146, 64, 14];
  const statusText = report.passed ? 'PASSED' : 'REVIEW RECOMMENDED';
  const pillW = report.passed ? 70 : 140;
  pushOp(drawRect(MARGIN_X + CONTENT_W - pillW - 16, summaryBottom + 60, pillW, 20, statusBg));
  pushOp(drawText(statusText, MARGIN_X + CONTENT_W - pillW - 6, summaryBottom + 66, 8.5, statusFg, true));

  const incorrectCount = Math.max(0, report.total_questions - report.correct_answers);
  pushOp(
    drawText(
      `Score: ${report.score}%   |   Correct: ${report.correct_answers} / ${report.total_questions}   |   Incorrect: ${incorrectCount}   |   Passing Threshold: ${report.pass_percentage}%`,
      MARGIN_X + 18,
      summaryBottom + 40,
      9.5,
      [51, 65, 85],
      true
    )
  );
  pushOp(
    drawText(
      `Completed: ${formatDateForPdf(report.completed_at)}   |   Report ID: ${report.id}`,
      MARGIN_X + 18,
      summaryBottom + 18,
      8.5,
      [100, 116, 139],
      false
    )
  );

  cursorY = summaryBottom - 18;

  pushOp(drawText(`Question-by-Question Review (${report.set_label})`, MARGIN_X, cursorY, 12, [22, 125, 120], true));
  cursorY -= 16;

  // =========================================================================
  // 3. QUESTION-BY-QUESTION BREAKDOWN
  // =========================================================================
  for (const q of report.questions) {
    const qTitleLines = wrapText(q.question_text, CONTENT_W - 28, 10, true);
    const yourAnsLines = wrapText(`Your Answer: ${q.selected_option_text}`, CONTENT_W - 44, 9, false);
    const correctAnsLines = !q.is_correct
      ? wrapText(`Correct Answer: ${q.correct_option_text}`, CONTENT_W - 44, 9, false)
      : [];
    const expLines = q.explanation
      ? wrapText(`Explanation: ${q.explanation}`, CONTENT_W - 44, 8.8, false)
      : [];

    const lineH = 12.5;
    const headerRowH = 20;
    const qBlockH = qTitleLines.length * 13.5 + 8;
    const yourBoxH = yourAnsLines.length * lineH + 14;
    const corrBoxH = correctAnsLines.length > 0 ? correctAnsLines.length * lineH + 14 + 6 : 0;
    const expBoxH = expLines.length > 0 ? expLines.length * lineH + 14 + 6 : 0;
    const cardH = 14 + headerRowH + qBlockH + yourBoxH + corrBoxH + expBoxH + 12;

    ensureSpace(cardH + 10);

    const cardBottom = cursorY - cardH;
    const borderRgb: [number, number, number] = q.is_correct ? [167, 215, 206] : [245, 185, 185];
    pushOp(drawRect(MARGIN_X, cardBottom, CONTENT_W, cardH, [252, 253, 253], borderRgb, 0.9));

    let y = cursorY - 18;

    // Question header + status badge
    pushOp(drawText(`QUESTION ${q.question_order} - ${(q.stage || 'Pharmacology').toUpperCase()}`, MARGIN_X + 14, y, 8.2, [22, 125, 120], true));
    const qBadgeBg: [number, number, number] = q.is_correct ? [220, 252, 231] : [254, 226, 226];
    const qBadgeFg: [number, number, number] = q.is_correct ? [22, 101, 52] : [153, 27, 27];
    const qBadgeTxt = q.is_correct ? 'CORRECT' : 'INCORRECT';
    pushOp(drawRect(MARGIN_X + CONTENT_W - 82, y - 4, 68, 15, qBadgeBg));
    pushOp(drawText(qBadgeTxt, MARGIN_X + CONTENT_W - 72, y, 7.8, qBadgeFg, true));

    y -= 18;

    // Question text
    for (const line of qTitleLines) {
      pushOp(drawText(line, MARGIN_X + 14, y, 10, [30, 41, 59], true));
      y -= 13.5;
    }
    y -= 4;

    // Your Answer box
    const yourBoxBottom = y - yourBoxH + 8;
    const yourBg: [number, number, number] = q.is_correct ? [232, 245, 241] : [254, 242, 242];
    const yourFg: [number, number, number] = q.is_correct ? [15, 81, 50] : [153, 27, 27];
    pushOp(drawRect(MARGIN_X + 14, yourBoxBottom, CONTENT_W - 28, yourBoxH, yourBg));
    let boxY = y - 6;
    for (const line of yourAnsLines) {
      pushOp(drawText(line, MARGIN_X + 22, boxY, 9, yourFg, false));
      boxY -= lineH;
    }
    y = yourBoxBottom - 6;

    // Correct Answer box (if wrong)
    if (correctAnsLines.length > 0) {
      const corrH = correctAnsLines.length * lineH + 14;
      const corrBottom = y - corrH + 6;
      pushOp(drawRect(MARGIN_X + 14, corrBottom, CONTENT_W - 28, corrH, [236, 253, 245]));
      let cy = y - 8;
      for (const line of correctAnsLines) {
        pushOp(drawText(line, MARGIN_X + 22, cy, 9, [6, 95, 70], true));
        cy -= lineH;
      }
      y = corrBottom - 6;
    }

    // Explanation box
    if (expLines.length > 0) {
      const expH = expLines.length * lineH + 14;
      const expBottom = y - expH + 6;
      pushOp(drawRect(MARGIN_X + 14, expBottom, CONTENT_W - 28, expH, [238, 246, 245]));
      pushOp(drawRect(MARGIN_X + 14, expBottom, 3, expH, [22, 125, 120]));
      let ey = y - 8;
      for (const line of expLines) {
        pushOp(drawText(line, MARGIN_X + 24, ey, 8.8, [51, 65, 85], false));
        ey -= lineH;
      }
    }

    cursorY = cardBottom - 12;
  }

  // Add footers to all pages
  const totalPages = pages.length;
  pages.forEach((ops, idx) => {
    ops.push(drawRect(MARGIN_X, FOOTER_Y + 12, CONTENT_W, 0.5, [226, 235, 233]));
    ops.push(
      drawText(
        `DrugTrek Assessment Report  |  Candidate: ${candName}  |  Page ${idx + 1} of ${totalPages}`,
        MARGIN_X,
        FOOTER_Y,
        8,
        [100, 116, 139],
        false
      )
    );
  });

  // Assemble PDF binary structure
  // Objects:
  // 1: Catalog
  // 2: Pages
  // 3: Font F1 (Helvetica)
  // 4: Font F2 (Helvetica-Bold)
  // 5..: Page + Content pairs
  const objects: string[] = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  const pageObjIds: number[] = [];
  const pageAndContentObjs: string[] = [];
  let nextObjId = 5;

  for (const ops of pages) {
    const pageObjId = nextObjId++;
    const contentObjId = nextObjId++;
    pageObjIds.push(pageObjId);

    const streamStr = ops.join('\n');
    pageAndContentObjs.push(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );
    pageAndContentObjs.push(
      `${contentObjId} 0 obj\n<< /Length ${streamStr.length} >>\nstream\n${streamStr}\nendstream\nendobj\n`
    );
  }

  objects.push(`2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>\nendobj\n`);
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
  objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');
  objects.push(...pageAndContentObjs);

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function triggerPdfDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

