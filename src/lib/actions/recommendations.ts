"use server";

import { requireAuth } from "@/src/lib/auth-utils";
import type { Session } from "@/src/lib/auth";
import {
  loadPictureRecommendations,
  loadVideoRecommendations,
} from "@/src/lib/recommendations/load";

export type { RecommendationItem } from "./recommendations-types";

export async function getVideoRecommendations(
  videoId: string,
  categoryId: string,
  participantIds: string[] = []
) {
  const session = (await requireAuth()) as Session;
  return loadVideoRecommendations(session, videoId, categoryId, participantIds);
}

export async function getPictureRecommendations(
  pictureId: string,
  categoryId: string,
  participantIds: string[] = []
) {
  const session = (await requireAuth()) as Session;
  return loadPictureRecommendations(session, pictureId, categoryId, participantIds);
}