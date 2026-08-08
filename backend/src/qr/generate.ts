import QRCode from "qrcode";
import { env } from "../config/env";

export async function generateQRDataUrl(publicId: string): Promise<string> {
  const url = `${env.publicFrontendUrl}/card/${publicId}`;
  return QRCode.toDataURL(url, {
    width: 200,
    margin: 2,
    color: { dark: "#1a1a1a", light: "#ffffff" },
  });
}
