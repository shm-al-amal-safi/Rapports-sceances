import { RequestHandler } from "express";
import Groq from "groq-sdk";
import { supabaseAdmin, ensureBucketExists } from "../lib/supabase";
import { generatePDFFromTemplate } from "../lib/pdf-generator";

export const handleGenerateReport: RequestHandler = async (req, res) => {
  const {
    title,
    location,
    time,
    objective,
    boysCount,
    girlsCount,
    leadersCount,
    category,
    beneficiary,
    description,
    evaluationPositive,
    evaluationNegative,
    recommendations,
    logos = [],
  } = req.body;

  let reformulatedContent = description;

  // AI-powered content enhancement (optional)
  if (process.env.GROQ_API_KEY) {
    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    try {
      const prompt = `
        أنت مساعد خبير في الكشافة الحسنية المغربية (SHM).
        قم بإعادة صياغة التقرير التالي بشكل احترافي ومؤسساتي، مع احترام القيم الكشفية.
        يجب أن يكون التقرير واضحاً ومنظماً وجاهزاً للأرشفة باللغة العربية.

        البيانات الأصلية:
        العنوان: ${title}
        المكان: ${location}
        الوقت: ${time}
        الهدف: ${objective}
        الفئة: ${category}
        لفائدة: ${beneficiary}
        الوصف: ${description}
        النقط الإيجابية: ${evaluationPositive}
        النقط السلبية: ${evaluationNegative}
        التوصيات: ${recommendations}

        أجب فقط بالمحتوى المعاد صياغته، منظماً حسب الأقسام.
      `;

      const chatCompletion = await groq.chat.completions.create({
        messages: [{ role: "user", content: prompt }],
        model: "llama-3.3-70b-versatile",
      });

      reformulatedContent =
        chatCompletion.choices[0]?.message?.content || description;
    } catch (aiError) {
      console.error("AI Reformulation Error:", aiError);
    }
  }

  const BUCKET = process.env.SUPABASE_REPORTS_BUCKET || "shm-reports";

  try {
    await ensureBucketExists(BUCKET);

    // Process logos and upload to storage
    const logoUrls: string[] = [];
    const logoBuffers: { data: Buffer; type: string }[] = [];

    for (const logo of (logos as any[]).slice(0, 3)) {
      try {
        const buffer = Buffer.from(logo.data, "base64");
        logoBuffers.push({ data: buffer, type: logo.type });

        const fileName = `logo_${Date.now()}_${logo.name}`;
        const { data, error } = await supabaseAdmin.storage
          .from(BUCKET)
          .upload(`logos/${fileName}`, buffer, {
            contentType: logo.type,
            upsert: true,
          });

        if (data) {
          const { data: urlData } = supabaseAdmin.storage
            .from(BUCKET)
            .getPublicUrl(`logos/${fileName}`);
          logoUrls.push(urlData.publicUrl);
        }
      } catch (e) {
        console.error("Logo Upload Error:", e);
      }
    }

    // Generate PDF using PDFKit
    const pdfBuffer = await generatePDFFromTemplate({
      title,
      location,
      time,
      objective,
      category,
      beneficiary,
      boysCount: parseInt(boysCount),
      girlsCount: parseInt(girlsCount),
      leadersCount: parseInt(leadersCount),
      description: reformulatedContent,
      evaluationPositive,
      evaluationNegative,
      recommendations,
      logoBuffers,
    });

    // Upload PDF to Supabase
    const fileName = `report_${Date.now()}.pdf`;

    const { data: storageData, error: storageError } = await supabaseAdmin
      .storage
      .from(BUCKET)
      .upload(fileName, pdfBuffer, { contentType: "application/pdf" });

    if (storageError) {
      console.error("Storage Error:", storageError);
      res.status(500).json({ error: "Failed to upload PDF" });
      return;
    }

    const { data: urlData } = supabaseAdmin.storage
      .from(BUCKET)
      .getPublicUrl(fileName);

    // Save report metadata to database
    const { error: dbError } = await supabaseAdmin.from("reports").insert({
      title,
      location,
      time,
      objective,
      participants_boys: parseInt(boysCount),
      participants_girls: parseInt(girlsCount),
      leaders_count: parseInt(leadersCount),
      category,
      beneficiary,
      description_original: description,
      description_reformulated: reformulatedContent,
      evaluation_positive: evaluationPositive,
      evaluation_negative: evaluationNegative,
      recommendations,
      pdf_url: urlData.publicUrl,
    });

    if (dbError) {
      console.error("DB Error:", dbError);
      res.status(500).json({ error: "Failed to save report data" });
      return;
    }

    res.json({ success: true, pdfUrl: urlData.publicUrl });
  } catch (error) {
    console.error("Error generating report:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
