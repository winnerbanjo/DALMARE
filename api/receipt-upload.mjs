import { put } from "@vercel/blob";

const MAX_RECEIPT_BYTES = 4 * 1024 * 1024;
const MIME_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf"
};

export const config = {
  api: { bodyParser: false }
};

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ success: false, error: "Method not allowed." });
  }

  const origin = request.headers.origin;
  if (!["https://dalmare.co", "https://www.dalmare.co"].includes(origin)) {
    return response.status(403).json({ success: false, error: "Receipt uploads are not allowed from this site." });
  }

  const orderId = String(request.query.orderId || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
  const contentType = String(request.headers["content-type"] || "").split(";")[0].toLowerCase();
  const extension = MIME_EXTENSIONS[contentType];
  if (!orderId) {
    return response.status(400).json({ success: false, error: "A valid order reference is required." });
  }
  if (!extension) {
    return response.status(415).json({ success: false, error: "Upload a JPG, PNG, WebP, or PDF receipt." });
  }

  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
      size += chunk.length;
      if (size > MAX_RECEIPT_BYTES) {
        return response.status(413).json({ success: false, error: "The receipt must be 4 MB or smaller." });
      }
      chunks.push(chunk);
    }
    if (!size) {
      return response.status(400).json({ success: false, error: "The receipt file is empty." });
    }

    const filename = `receipts/order-${orderId}/${Date.now()}.${extension}`;
    const blob = await put(filename, Buffer.concat(chunks), {
      access: "private",
      addRandomSuffix: true,
      contentType
    });

    return response.status(200).json({ success: true, receiptId: blob.pathname });
  } catch (error) {
    console.error("Private receipt upload failed:", error);
    return response.status(503).json({
      success: false,
      error: "Receipt upload is temporarily unavailable. Please try again or contact the store."
    });
  }
}
