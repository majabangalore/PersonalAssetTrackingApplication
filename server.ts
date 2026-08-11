import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload limit for base64 bill image scans
app.use(express.json({ limit: "25mb" }));

// Server-side Gemini client helper
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI Bill / Receipt Scan Endpoint
app.post("/api/scan-bill", async (req, res) => {
  try {
    const { imageBase64, mimeType = "image/jpeg" } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "Missing imageBase64 payload" });
    }

    // Sanitize base64 string
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const ai = getGeminiClient();

    const promptText = `Analyze this gold purchase bill/receipt/tax invoice and extract all relevant transaction and inventory information into a JSON object.

Fields to extract:
- jewelerName: Name of the jewelry shop/merchant
- invoiceNumber: Bill/Invoice number or receipt reference
- invoiceDate: Purchase date in YYYY-MM-DD format (if year is 2-digit e.g. 24, convert to 2024)
- itemName: Description of item (e.g., "22K Gold Temple Necklace", "24K Gold Coin 10g", "Gold Bangles Set")
- purity: Purity level. Must be one of: "24K", "22K", "18K", "14K". (Default to "22K" if standard jewelry or 916 KDM, or "24K" if 999 coin/bar)
- category: One of "Coins", "Bars", "Necklace", "Ring", "Bangles", "Earrings", "Bracelet", "Chain", "Ornaments", "Other"
- grossWeightGrams: Gross weight of the item in grams (number)
- netGoldWeightGrams: Net pure gold weight in grams (number). If not mentioned, set equal to grossWeightGrams.
- goldRatePerGramPaid: Price paid per gram for gold (number)
- makingChargesPaid: Making / craftsmanship charges or wastage cost (number, 0 if not listed)
- taxesPaid: GST / VAT / Sales tax amount (number, 0 if not listed)
- totalCostPaid: Final invoice total amount paid (number)
- rawNotes: Any certificate numbers (HUID, Hallmark, PAMP serial), stone weights, or key notes visible on the receipt.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: mimeType,
            },
          },
          { text: promptText },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            jewelerName: { type: Type.STRING },
            invoiceNumber: { type: Type.STRING },
            invoiceDate: { type: Type.STRING },
            itemName: { type: Type.STRING },
            purity: { type: Type.STRING },
            category: { type: Type.STRING },
            grossWeightGrams: { type: Type.NUMBER },
            netGoldWeightGrams: { type: Type.NUMBER },
            goldRatePerGramPaid: { type: Type.NUMBER },
            makingChargesPaid: { type: Type.NUMBER },
            taxesPaid: { type: Type.NUMBER },
            totalCostPaid: { type: Type.NUMBER },
            rawNotes: { type: Type.STRING },
          },
        },
      },
    });

    const jsonText = response.text || "{}";
    const extractedData = JSON.parse(jsonText);

    return res.json({
      success: true,
      data: extractedData,
    });
  } catch (err: any) {
    console.error("Error scanning bill:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "Failed to parse bill with Gemini AI",
    });
  }
});

async function startServer() {
  // Vite middleware setup for dev vs static serving for prod
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
