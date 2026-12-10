export interface RecommendationItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  imageUrl?: string;
  views: number;
  createdAt: Date;
  uploadedBy: { id: string; username: string; profilePicture: string | null };
  reason: string;
}