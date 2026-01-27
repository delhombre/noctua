import { NextResponse } from "next/server";
import { z } from "zod";
import { env } from "@/env";
import { fetchNextTracks } from "@/music/application/use-cases/fetch-next-tracks";
import { parseTags } from "@/music/domain/tagging";
import { resolveCatalogKind } from "@/music/infra/catalogs/catalog-factory";
import { createJamendoCatalog } from "@/music/infra/catalogs/jamendo-catalog";
import { createLocalCatalog } from "@/music/infra/catalogs/local-catalog";
import { createRedisTrackHistory } from "@/music/infra/redis/redis-track-history";
import { createRedisTrackQueue } from "@/music/infra/redis/redis-track-queue";

const requestSchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).optional(),
  knownTrackIds: z.array(z.string()).optional(),
});

export async function POST(request: Request) {
  const userId = request.headers.get("x-noctua-user-id");

  if (!userId) {
    return NextResponse.json({ error: "Missing user id" }, { status: 400 });
  }

  const body = requestSchema.safeParse(await request.json().catch(() => ({})));

  if (!body.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const tags = parseTags(env.NOCTUA_TAGS);
  const limit = body.data.limit ?? env.NOCTUA_LIMIT;
  const knownTrackIds = body.data.knownTrackIds ?? [];

  const fallbackCatalog = createLocalCatalog();
  const primaryCatalog =
    resolveCatalogKind(env.JAMENDO_CLIENT_ID) === "jamendo"
      ? createJamendoCatalog({ clientId: env.JAMENDO_CLIENT_ID })
      : fallbackCatalog;

  const queue = createRedisTrackQueue();
  const history = createRedisTrackHistory();

  if (knownTrackIds.length > 0) {
    await history.addSeen(userId, knownTrackIds);
  }

  const tracks = await fetchNextTracks(primaryCatalog, queue, history, {
    userId,
    tags,
    limit,
  });

  return NextResponse.json({ tracks });
}
