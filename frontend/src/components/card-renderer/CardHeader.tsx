import { CardQRCode } from "./CardQRCode";

interface Props {
  publicId: string;
  titleAr: string;
  titleEn: string;
}

export function CardHeader({ publicId, titleAr, titleEn }: Props) {
  return (
    <div className="card-renderer-header">
      <CardQRCode publicId={publicId} />
      <div className="card-renderer-title-area">
        <h1 className="card-renderer-title">{titleEn} - {titleAr}</h1>
        <p className="card-renderer-subtitle-ar">نقل البضائع على الطرق البرية</p>
        <p className="card-renderer-subtitle-en">Road Freight Transport</p>
      </div>
      <div className="card-renderer-logo">
        الشعار<br />Logo
      </div>
    </div>
  );
}
