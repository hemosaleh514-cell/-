import { Badge } from "../ui/Badge";

interface CardStatusBadgeProps {
  publicAccess: boolean;
}

export function CardStatusBadge({ publicAccess }: CardStatusBadgeProps) {
  if (publicAccess) {
    return <Badge variant="success">متاحة للعامة</Badge>;
  }
  return <Badge variant="danger">غير متاحة للعامة</Badge>;
}
