import { useState } from "react";
import { Button } from "../ui/Button";
import { Toggle } from "../ui/Toggle";
import { getPublicUrl } from "../../utils/format";
import { CardType } from "../../types";

interface CardActionsProps {
  cardId: string;
  publicId: string;
  publicAccess: boolean;
  cardType: CardType;
  onToggleAccess: (enabled: boolean) => void;
  onDelete: () => void;
  onEdit: () => void;
  isToggling: boolean;
}

export function CardActions({
  cardId,
  publicId,
  publicAccess,
  cardType,
  onToggleAccess,
  onDelete,
  onEdit,
  isToggling,
}: CardActionsProps) {
  const [copied, setCopied] = useState(false);
  const publicUrl = getPublicUrl(publicId);

  const handleCopyUrl = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ url: publicUrl });
      } else {
        await navigator.clipboard.writeText(publicUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      try {
        await navigator.clipboard.writeText(publicUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // Fallback
      }
    }
  };

  const handleDownloadPdf = () => {
    window.open(`/api/cards/${cardId}/pdf`, "_blank");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-4">
        <span className="text-sm font-medium text-gray-700">الوصول العام</span>
        <Toggle enabled={publicAccess} onChange={onToggleAccess} />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="primary" size="sm" onClick={handleDownloadPdf}>
          تحميل PDF
        </Button>
        <Button variant="secondary" size="sm" onClick={handleCopyUrl}>
          {copied ? "تم النسخ ✓" : "نسخ الرابط"}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => window.open(publicUrl, "_blank")}>
          فتح الرابط العام
        </Button>
        <Button variant="secondary" size="sm" onClick={onEdit}>
          تعديل
        </Button>
        <Button variant="danger" size="sm" onClick={onDelete}>
          حذف
        </Button>
      </div>
    </div>
  );
}
