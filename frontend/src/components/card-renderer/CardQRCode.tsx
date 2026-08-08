import { QRCodeSVG } from "qrcode.react";

interface Props {
  publicId: string;
  size?: number;
}

export function CardQRCode({ publicId, size = 80 }: Props) {
  const url = `${window.location.origin}/card/${publicId}`;
  return (
    <div className="card-renderer-qr">
      <QRCodeSVG value={url} size={size} level="M" marginSize={1} fgColor="#1a1a1a" />
    </div>
  );
}
