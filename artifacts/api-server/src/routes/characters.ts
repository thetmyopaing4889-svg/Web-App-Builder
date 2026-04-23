import { Router, type IRouter } from "express";
import { db, charactersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListCharactersResponse,
  CreateCharacterBody,
  GetCharacterParams,
  GetCharacterResponse,
  UpdateCharacterParams,
  UpdateCharacterBody,
  UpdateCharacterResponse,
  DeleteCharacterParams,
  DeleteCharacterResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/characters", async (_req, res): Promise<void> => {
  const characters = await db.select().from(charactersTable).orderBy(charactersTable.createdAt);
  res.json(ListCharactersResponse.parse({
    characters: characters.map((c) => ({
      ...c,
      nameMm: c.nameMm ?? undefined,
      referenceImageUrl: c.referenceImageUrl ?? undefined,
      createdAt: c.createdAt.toISOString(),
    })),
  }));
});

router.post("/characters", async (req, res): Promise<void> => {
  const parsed = CreateCharacterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [character] = await db.insert(charactersTable).values({
    name: parsed.data.name,
    nameMm: parsed.data.nameMm ?? null,
    fruit: parsed.data.fruit,
    costume: parsed.data.costume,
    personality: parsed.data.personality,
    referenceImageUrl: parsed.data.referenceImageUrl ?? null,
    promptDescription: parsed.data.promptDescription,
  }).returning();

  res.status(201).json(GetCharacterResponse.parse({
    ...character,
    nameMm: character.nameMm ?? undefined,
    referenceImageUrl: character.referenceImageUrl ?? undefined,
    createdAt: character.createdAt.toISOString(),
  }));
});

router.get("/characters/:id", async (req, res): Promise<void> => {
  const params = GetCharacterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [character] = await db.select().from(charactersTable).where(eq(charactersTable.id, params.data.id));
  if (!character) {
    res.status(404).json({ error: "Character not found" });
    return;
  }

  res.json(GetCharacterResponse.parse({
    ...character,
    nameMm: character.nameMm ?? undefined,
    referenceImageUrl: character.referenceImageUrl ?? undefined,
    createdAt: character.createdAt.toISOString(),
  }));
});

router.put("/characters/:id", async (req, res): Promise<void> => {
  const params = UpdateCharacterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const parsed = UpdateCharacterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [character] = await db.update(charactersTable).set({
    name: parsed.data.name,
    nameMm: parsed.data.nameMm ?? null,
    fruit: parsed.data.fruit,
    costume: parsed.data.costume,
    personality: parsed.data.personality,
    referenceImageUrl: parsed.data.referenceImageUrl ?? null,
    promptDescription: parsed.data.promptDescription,
  }).where(eq(charactersTable.id, params.data.id)).returning();

  if (!character) {
    res.status(404).json({ error: "Character not found" });
    return;
  }

  res.json(UpdateCharacterResponse.parse({
    ...character,
    nameMm: character.nameMm ?? undefined,
    referenceImageUrl: character.referenceImageUrl ?? undefined,
    createdAt: character.createdAt.toISOString(),
  }));
});

router.delete("/characters/:id", async (req, res): Promise<void> => {
  const params = DeleteCharacterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [deleted] = await db.delete(charactersTable).where(eq(charactersTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Character not found" });
    return;
  }

  res.json(DeleteCharacterResponse.parse({ message: "Deleted" }));
});

export default router;
