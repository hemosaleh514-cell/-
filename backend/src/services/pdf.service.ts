import puppeteer from "puppeteer";
import { getCardHtml } from "../pdf/template";
import { generateQRDataUrl } from "../qr/generate";
import { logger } from "../utils/logger";

async function launchBrowser() {
  return puppeteer.launch({
    headless: true,
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--disable-accelerated-2d-canvas",
      "--no-first-run",
      "--no-zygote",
    ],
  });
}

async function renderPdf(html: string, landscape = false): Promise<Buffer> {
  let browser;
  try {
    browser = await launchBrowser();
    const page = await browser.newPage();
    await page.setViewport({ width: landscape ? 1123 : 794, height: landscape ? 794 : 1123 });
    await page.setContent(html, { waitUntil: "networkidle0" });
    const pdf = await page.pdf({
      format: "A4",
      landscape,
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });
    return Buffer.from(pdf);
  } finally {
    if (browser) {
      await browser.close().catch((err) => logger.error(err, "Failed to close browser"));
    }
  }
}

export async function generateCardPdf(card: any): Promise<Buffer> {
  const qrDataUrl = await generateQRDataUrl(card.publicId);
  const html = getCardHtml(card, qrDataUrl);
  return renderPdf(html, false); // Using portrait orientation, matching the on-screen card proportions better
}
