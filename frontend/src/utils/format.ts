export function getPublicUrl(publicId: string): string {
  const base = import.meta.env.VITE_PUBLIC_URL || window.location.origin;
  return `${base}/card/${publicId}`;
}
