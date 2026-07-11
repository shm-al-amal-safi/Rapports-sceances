/**
 * Professional PDF Generator with Table Structure
 * Generates RTL Arabic PDFs with proper table layout
 */

import PDFDocument from "pdfkit";
import path from "path";
import arabicReshaper from "arabic-reshaper";
import Bidi from "bidi-js";

const bidi = new Bidi();
const { convertArabic } = arabicReshaper;

const prepareArabic = (text: string): string => {
  if (!text) return "";
  try {
    const reshaped = convertArabic(text);
    const embeddingLevels = bidi.getEmbeddingLevels(reshaped, "rtl");
    const reordered = bidi.reorderChars(reshaped, embeddingLevels);
    return reordered;
  } catch (e) {
    console.error("Arabic preparation error:", e);
    return text;
  }
};

interface PDFGenerationOptions {
  title: string;
  location: string;
  time: string;
  objective: string;
  category: string;
  beneficiary: string;
  boysCount: number;
  girlsCount: number;
  leadersCount: number;
  description: string;
  evaluationPositive: string;
  evaluationNegative: string;
  recommendations: string;
  logoBuffers: Array<{ data: Buffer; type: string }>;
}

interface TableRow {
  label: string;
  value: string;
}

export async function generatePDFFromTemplate(
  options: PDFGenerationOptions
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        margin: 30,
        layout: "portrait",
        bufferPages: true,
      });

      const buffers: Buffer[] = [];
      doc.on("data", (chunk) => buffers.push(chunk));
      doc.on("error", reject);

      doc.on("end", () => {
        resolve(Buffer.concat(buffers));
      });

      // Load fonts
      const regularFont = path.join(
        process.cwd(),
        "server/assets/Amiri-Regular.ttf"
      );
      const boldFont = path.join(process.cwd(), "server/assets/Amiri-Bold.ttf");

      doc.registerFont("Arabic-Regular", regularFont);
      doc.registerFont("Arabic-Bold", boldFont);

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const marginLeft = 30;
      const marginRight = 30;
      const contentWidth = pageWidth - marginLeft - marginRight;

      // ===== HEADER WITH LOGOS =====
      let logoX = marginRight;
      const logoSize = 60;

      for (const logo of options.logoBuffers.slice(0, 2)) {
        try {
          doc.image(logo.data, logoX, 30, {
            width: logoSize,
            height: logoSize,
          });
          logoX += logoSize + 15;
        } catch (e) {
          console.error("Logo error:", e);
        }
      }

      // Header text - centered
      const orgName = process.env.ORG_NAME || "الكشفية الحسنية المغربية";
      const orgBranch = process.env.ORG_BRANCH || "";

      doc.font("Arabic-Bold", 14).text(prepareArabic("بسم الله الرحمن الرحيم"), {
        align: "center",
        width: contentWidth,
      });

      doc
        .font("Arabic-Bold", 11)
        .text(prepareArabic(orgName), {
          align: "center",
          width: contentWidth,
        });

      doc.moveDown(0.3);
      doc
        .font("Arabic-Bold", 12)
        .text(prepareArabic(`تقرير حول ${options.title}`), {
          align: "center",
          width: contentWidth,
        });

      // Separator line
      doc.moveTo(marginRight, doc.y + 10).lineTo(pageWidth - marginRight, doc.y + 10).stroke();
      doc.moveDown(1);

      // ===== MAIN TABLE =====
      const tableRows: TableRow[] = [
        { label: "التاريخ", value: new Date().toLocaleDateString("ar-MA") },
        { label: "الوقت", value: options.time },
        { label: "المكان", value: options.location },
        {
          label: "عدد المشاركين",
          value: `الذكور: ${options.boysCount} | الإناث: ${options.girlsCount} | القادة: ${options.leadersCount}`,
        },
        { label: "الفئة المستهدفة", value: options.category },
        { label: "الجهة المنظمة", value: options.beneficiary },
      ];

      const contentSections: TableRow[] = [
        { label: "الهدف من النشاط", value: options.objective },
        { label: "محتوى التقرير - سير النشاط", value: options.description },
        { label: "النقاط الإيجابية", value: options.evaluationPositive },
        { label: "النقاط السلبية والملاحظات", value: options.evaluationNegative },
        { label: "التوصيات والاقتراحات", value: options.recommendations },
      ];

      // Draw table
      const cellPadding = 8;
      const labelCellWidth = 120;
      const valueCellWidth = contentWidth - labelCellWidth - 2;
      const rowHeight = 35;

      // Table header background
      const tableStartY = doc.y;
      const labelX = pageWidth - marginRight - labelCellWidth;
      const valueX = marginRight;

      // Draw all rows
      let currentY = tableStartY;

      // Info rows (shorter)
      for (let i = 0; i < tableRows.length; i++) {
        const row = tableRows[i];
        const isEvenRow = i % 2 === 0;
        const bgColor = isEvenRow ? "#fdf6e3" : "#f5e6cc"; // Cream colors

        // Draw background
        doc.rect(marginRight, currentY, contentWidth, rowHeight).fill(bgColor);

        // Draw borders
        doc.lineWidth(1).strokeColor("#c4b5a0");
        doc.rect(marginRight, currentY, contentWidth, rowHeight).stroke();
        doc.moveTo(labelX, currentY).lineTo(labelX, currentY + rowHeight).stroke();

        // Label (right cell - RTL)
        doc.fillColor("#8B6F47");
        doc.font("Arabic-Bold", 9);
        doc.text(prepareArabic(row.label), labelX + cellPadding, currentY + cellPadding, {
          width: labelCellWidth - cellPadding * 2,
          align: "right",
          height: rowHeight - cellPadding * 2,
        });

        // Value (left cell - RTL)
        doc.fillColor("#2C2416");
        doc.font("Arabic-Regular", 9);
        doc.text(prepareArabic(row.value), valueX + cellPadding, currentY + cellPadding, {
          width: valueCellWidth - cellPadding * 2,
          align: "right",
          height: rowHeight - cellPadding * 2,
        });

        currentY += rowHeight;
      }

      doc.fillColor("#000000");
      doc.moveDown(2);
      currentY = doc.y;

      // Content sections rows (taller for multiline text)
      for (let i = 0; i < contentSections.length; i++) {
        const row = contentSections[i];
        const isEvenRow = i % 2 === 0;
        const bgColor = isEvenRow ? "#fdf6e3" : "#f5e6cc";

        // Calculate required height for text
        const tempY = doc.y;
        doc.fontSize(8);
        const valueHeight = doc.heightOfString(prepareArabic(row.value), {
          width: valueCellWidth - cellPadding * 2,
        });
        doc.y = tempY;

        const sectionRowHeight = Math.max(valueHeight + cellPadding * 2, 50);

        // Draw background
        doc.rect(marginRight, currentY, contentWidth, sectionRowHeight).fill(bgColor);

        // Draw borders
        doc.lineWidth(1).strokeColor("#c4b5a0");
        doc.rect(marginRight, currentY, contentWidth, sectionRowHeight).stroke();
        doc.moveTo(labelX, currentY).lineTo(labelX, currentY + sectionRowHeight).stroke();

        // Label (right cell)
        doc.fillColor("#8B6F47");
        doc.font("Arabic-Bold", 9);
        doc.text(prepareArabic(row.label), labelX + cellPadding, currentY + cellPadding, {
          width: labelCellWidth - cellPadding * 2,
          align: "right",
          height: sectionRowHeight - cellPadding * 2,
        });

        // Value (left cell - multiline)
        doc.fillColor("#2C2416");
        doc.font("Arabic-Regular", 8);
        doc.text(prepareArabic(row.value), valueX + cellPadding, currentY + cellPadding, {
          width: valueCellWidth - cellPadding * 2,
          align: "right",
          height: sectionRowHeight - cellPadding * 2,
        });

        currentY += sectionRowHeight;
      }

      doc.fillColor("#000000");
      doc.moveDown(2);

      // ===== FOOTER =====
      const footerY = pageHeight - 40;
      doc.moveTo(marginRight, footerY).lineTo(pageWidth - marginRight, footerY).stroke();

      doc.fontSize(8).font("Arabic-Regular");
      doc.text(
        prepareArabic(
          `تم إنشاء هذا التقرير بواسطة نظام إدارة التقارير - ${process.env.ORG_NAME || "الكشفية الحسنية المغربية"}`
        ),
        marginRight,
        footerY + 10,
        {
          align: "center",
          width: contentWidth,
        }
      );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
