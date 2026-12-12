export interface RecommendationItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  imageUrl?: string;
  width?: number | null;
  height?: number | null;
  views: number;
  createdAt: Date;
  uploadedBy: { id: string; username: string; profilePicture: string | null };
  reason: string;
}