import { Router, type IRouter } from "express";
import { db, galleryTable, charactersTable } from "@workspace/db";
import { eq, desc, count, and, gte, sql } from "drizzle-orm";
import {
  ListGalleryQueryParams,
  ListGalleryResponse,
  DeleteGalleryItemParams,
  DeleteGalleryItemResponse,
  GetGalleryStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/gallery", async (req, res): Promise<void> => {
  const parsed = ListGalleryQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { type = "all", characterId, limit = 20, offset = 0 } = parsed.data;

  const conditions = [];
  if (type !== "all") {
    conditions.push(eq(galleryTable.type, type));
  }
  if (characterId) {
    conditions.push(eq(galleryTable.characterId, characterId));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [items, totalResult] = await Promise.all([
    db.select({
      id: galleryTable.id,
      type: galleryTable.type,
      url: galleryTable.url,
      prompt: galleryTable.prompt,
      provider: galleryTable.provider,
      characterId: galleryTable.characterId,
      isFavorite: galleryTable.isFavorite,
      caption: galleryTable.caption,
      hashtags: galleryTable.hashtags,
      characterName: charactersTable.name,
      createdAt: galleryTable.createdAt,
    })
    .from(galleryTable)
    .leftJoin(charactersTable, eq(galleryTable.characterId, charactersTable.id))
    .where(whereClause)
    .orderBy(desc(galleryTable.createdAt))
    .limit(limit)
    .offset(offset),
    db.select({ total: count() }).from(galleryTable).where(whereClause),
  ]);

  res.json(ListGalleryResponse.parse({
    items: items.map((i) => ({
      id: i.id,
      type: i.type,
      url: i.url,
      prompt: i.prompt,
      provider: i.provider,
      characterId: i.characterId,
      isFavorite: i.isFavorite,
      caption: i.caption ?? undefined,
      hashtags: i.hashtags ?? undefined,
      characterName: i.characterName ?? undefined,
      createdAt: i.createdAt.toISOString(),
    })),
    total: totalResult[0]?.total ?? 0,
  }));
});

router.get("/gallery/stats", async (req, res): Promise<void> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [imageCount, videoCount, charCount, todayCount] = await Promise.all([
    db.select({ total: count() }).from(galleryTable).where(eq(galleryTable.type, "image")),
    db.select({ total: count() }).from(galleryTable).where(eq(galleryTable.type, "video")),
    db.select({ total: count() }).from(charactersTable),
    db.select({ total: count() }).from(galleryTable).where(gte(galleryTable.createdAt, today)),
  ]);

  res.json(GetGalleryStatsResponse.parse({
    totalImages: imageCount[0]?.total ?? 0,
    totalVideos: videoCount[0]?.total ?? 0,
    totalCharacters: charCount[0]?.total ?? 0,
    todayGenerations: todayCount[0]?.total ?? 0,
  }));
});

router.delete("/gallery/:id", async (req, res): Promise<void> => {
  const params = DeleteGalleryItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [deleted] = await db.delete(galleryTable).where(eq(galleryTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  res.json(DeleteGalleryItemResponse.parse({ message: "Deleted" }));
});

export default router;
