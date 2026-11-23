"use server";

import { getEffectiveRole, requireAuth } from "@/src/lib/auth-utils";
import { prisma } from "@/src/lib/prisma";
import { mixUnseen, scoreRecommendations } from "@/src/lib/recommendations/score";

const RESULT_SIZE = 8;
const CANDIDATE_POOL = 40;

export interface RecommendationItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  imageUrl?: string;
  views: number;
  createdAt: Date;
  uploadedBy: { id: string; username: string; profilePicture: string | null };
  /** "Same game", "With {name}" or "Popular". */
  reason: string;
}

/** Guests may only see public content. Also returns the viewer id for the seen penalty. */
async function viewer() {
  const session = await requireAuth();
  const isGuest = getEffectiveRole(session) === "guest";
  return {
    publicOnly: isGuest ? { isPublic: true } : {},
    userId: isGuest ? null : (session?.user?.id ?? null),
  };
}

interface RawCandidate {
  id: string;
  title: string;
  thumbnailUrl: string;
  imageUrl?: string;
  views: number;
  createdAt: Date;
  categoryId: string;
  uploadedBy: { id: string; name: string; image: string | null };
  participants: { userId: string; user: { name: string } }[];
}

interface Source {
  /** Candidates sharing the category or a participant (or, with `fill`, recent popular ones). */
  find: (args: { categoryId: string; participantIds: string[]; excludeIds: string[]; fill: boolean; take: number }) => Promise<RawCandidate[]>;
  seen: (userId: string, ids: string[]) => Promise<string[]>;
}

async function recommend(
  source: Source,
  currentId: string,
  categoryId: string,
  participantIds: string[]
): Promise<RecommendationItem[]> {
  const { userId } = await viewer();
  const safeParticipantIds = participantIds.slice(0, 20);

  // 1. One candidate query (same category or shared participants).
  let candidates = await source.find({
    categoryId,
    participantIds: safeParticipantIds,
    excludeIds: [currentId],
    fill: false,
    take: CANDIDATE_POOL,
  });

  // 2. Not enough: fill with recent popular items.
  if (candidates.length < RESULT_SIZE) {
    const fill = await source.find({
      categoryId,
      participantIds: [],
      excludeIds: [currentId, ...candidates.map((c) => c.id)],
      fill: true,
      take: RESULT_SIZE - candidates.length,
    });
    candidates = [...candidates, ...fill];
  }
  if (candidates.length === 0) return [];

  // 3. One query for what the viewer has already opened.
  const seenIds = new Set(userId ? await source.seen(userId, candidates.map((c) => c.id)) : []);

  const names: Record<string, string> = {};
  for (const c of candidates) for (const p of c.participants) names[p.userId] = p.user.name;

  const scored = scoreRecommendations(
    candidates.map((c) => ({
      ...c,
      participantIds: c.participants.map((p) => p.userId),
      seen: seenIds.has(c.id),
    })),
    { categoryId, participantIds: safeParticipantIds, participantNames: names }
  );

  return mixUnseen(scored, RESULT_SIZE).map((c) => ({
    id: c.id,
    title: c.title,
    thumbnailUrl: c.thumbnailUrl,
    imageUrl: c.imageUrl,
    views: c.views,
    createdAt: c.createdAt,
    uploadedBy: { id: c.uploadedBy.id, username: c.uploadedBy.name, profilePicture: c.uploadedBy.image },
    reason: c.reason,
  }));
}

const participantSelect = { select: { userId: true, user: { select: { name: true } } } } as const;
const uploaderSelect = { select: { id: true, name: true, image: true } } as const;

export async function getVideoRecommendations(videoId: string, categoryId: string, participantIds: string[] = []) {
  const { publicOnly } = await viewer();
  return recommend(
    {
      find: ({ categoryId, participantIds, excludeIds, fill, take }) =>
        prisma.video.findMany({
          where: {
            ...publicOnly,
            id: { notIn: excludeIds },
            ...(fill
              ? {}
              : {
                  OR: [
                    { categoryId },
                    ...(participantIds.length > 0 ? [{ participants: { some: { userId: { in: participantIds } } } }] : []),
                  ],
                }),
          },
          take,
          orderBy: [{ views: "desc" }, { createdAt: "desc" }],
          select: {
            id: true,
            title: true,
            thumbnailUrl: true,
            views: true,
            createdAt: true,
            categoryId: true,
            uploadedBy: uploaderSelect,
            participants: participantSelect,
          },
        }),
      seen: async (userId, ids) =>
        (await prisma.userVideoView.findMany({ where: { userId, videoId: { in: ids } }, select: { videoId: true } })).map(
          (v) => v.videoId
        ),
    },
    videoId,
    categoryId,
    participantIds
  );
}

export async function getPictureRecommendations(pictureId: string, categoryId: string, participantIds: string[] = []) {
  const { publicOnly } = await viewer();
  return recommend(
    {
      find: ({ categoryId, participantIds, excludeIds, fill, take }) =>
        prisma.picture.findMany({
          where: {
            ...publicOnly,
            id: { notIn: excludeIds },
            ...(fill
              ? {}
              : {
                  OR: [
                    { categoryId },
                    ...(participantIds.length > 0 ? [{ participants: { some: { userId: { in: participantIds } } } }] : []),
                  ],
                }),
          },
          take,
          orderBy: [{ views: "desc" }, { createdAt: "desc" }],
          select: {
            id: true,
            title: true,
            imageUrl: true,
            thumbnailUrl: true,
            views: true,
            createdAt: true,
            categoryId: true,
            uploadedBy: uploaderSelect,
            participants: participantSelect,
          },
        }),
      seen: async (userId, ids) =>
        (
          await prisma.userPictureView.findMany({ where: { userId, pictureId: { in: ids } }, select: { pictureId: true } })
        ).map((v) => v.pictureId),
    },
    pictureId,
    categoryId,
    participantIds
  );
}
