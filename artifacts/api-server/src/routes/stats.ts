import { Router, type IRouter } from "express";
import { db, galleryTable, charactersTable } from "@workspace/db";
import { eq, desc, count, gte, sql } from "drizzle-orm";
import {
  GetDashboardStatsResponse,
  GetRecentActivityResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats/dashboard", async (_req, res): Promise<void> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [imageCount, videoCount, charCount, todayCount, favCount] = await Promise.all([
    db.select({ total: count() }).from(galleryTable).where(eq(galleryTable.type, "image")),
    db.select({ total: count() }).from(galleryTable).where(eq(galleryTable.type, "video")),
    db.select({ total: count() }).from(charactersTable),
    db.select({ total: count() }).from(galleryTable).where(gte(galleryTable.createdAt, today)),
    db.select({ total: count() }).from(galleryTable).where(eq(galleryTable.isFavorite, true)),
  ]);

  // Find top character by most generations
  const topCharResult = await db
    .select({ name: charactersTable.name, cnt: count(galleryTable.id) })
    .from(galleryTable)
    .leftJoin(charactersTable, eq(galleryTable.characterId, charactersTable.id))
    .where(sql`${galleryTable.characterId} IS NOT NULL`)
    .groupBy(charactersTable.name)
    .orderBy(desc(count(galleryTable.id)))
    .limit(1);

  res.json(GetDashboardStatsResponse.parse({
    totalImages: imageCount[0]?.total ?? 0,
    totalVideos: videoCount[0]?.total ?? 0,
    totalCharacters: charCount[0]?.total ?? 0,
    todayGenerations: todayCount[0]?.total ?? 0,
    totalFavorites: favCount[0]?.total ?? 0,
    topCharacter: topCharResult[0]?.name ?? undefined,
    storageUsedMb: 0,
  }));
});

router.get("/stats/recent", async (_req, res): Promise<void> => {
  const items = await db
    .select({
      id: galleryTable.id,
      type: galleryTable.type,
      url: galleryTable.url,
      prompt: galleryTable.prompt,
      provider: galleryTable.provider,
      characterName: charactersTable.name,
      createdAt: galleryTable.createdAt,
    })
    .from(galleryTable)
    .leftJoin(charactersTable, eq(galleryTable.characterId, charactersTable.id))
    .orderBy(desc(galleryTable.createdAt))
    .limit(12);

  res.json(GetRecentActivityResponse.parse({
    items: items.map((i) => ({
      id: i.id,
      type: i.type,
      url: i.url,
      prompt: i.prompt,
      provider: i.provider,
      characterName: i.characterName ?? undefined,
      createdAt: i.createdAt.toISOString(),
    })),
  }));
});

export default router;
