import { NextResponse } from "next/server";
import { z } from "zod";
import { env } from "@/env";
import { fetchNextTracksWithMeta } from "@/music/application/use-cases/fetch-next-tracks-with-meta";
import { parseTags } from "@/music/domain/tagging";
import { resolveCatalogKind } from "@/music/infra/catalogs/catalog-factory";
import { createJamendoCatalog } from "@/music/infra/catalogs/jamendo-catalog";
import { createLocalCatalog } from "@/music/infra/catalogs/local-catalog";
import { logInfo } from "@/music/infra/logging/logger";
import { getRedisClient } from "@/music/infra/redis/redis-client";
import { createRedisTrackCursor } from "@/music/infra/redis/redis-track-cursor";
import { createRedisTrackHistory } from "@/music/infra/redis/redis-track-history";
import { createRedisTrackQueue } from "@/music/infra/redis/redis-track-queue";
import { buildPlaylistCacheKey, shouldUseCachedPlaylist } from "@/music/ui/playlist-cache";
import { combineRefillResults } from "@/music/ui/playlist-refill";
import { parsePlaylistResponse } from "@/music/ui/playlist-response";
import { expandTags } from "@/music/ui/tag-expansion";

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
  const fallbackTags = parseTags(env.NOCTUA_FALLBACK_TAGS);
  const limit = body.data.limit ?? env.NOCTUA_LIMIT;
  const knownTrackIds = body.data.knownTrackIds ?? [];
  const startedAt = Date.now();

  const fallbackCatalog = createLocalCatalog();
  const primaryCatalog =
    resolveCatalogKind(env.JAMENDO_CLIENT_ID) === "jamendo"
      ? createJamendoCatalog({ clientId: env.JAMENDO_CLIENT_ID })
      : fallbackCatalog;

  const queue = createRedisTrackQueue();
  const history = createRedisTrackHistory();
  const cursor = createRedisTrackCursor();

  if (knownTrackIds.length > 0) {
    await history.addSeen(userId, knownTrackIds);
  }

  const cacheTtlSeconds = env.NOCTUA_CACHE_TTL_SECONDS;
  let cacheHit = false;

  if (cacheTtlSeconds > 0) {
    const cacheKey = buildPlaylistCacheKey({
      userId,
      tags,
      limit,
      knownTrackIds,
    });
    const cached = await getRedisClient().get(cacheKey);

    if (cached) {
      try {
        const parsed = parsePlaylistResponse(JSON.parse(cached));
        if (shouldUseCachedPlaylist(parsed, knownTrackIds)) {
          cacheHit = true;
          logInfo("playlist-cache-hit", {
            userId,
            limit,
            known: knownTrackIds.length,
            returned: parsed.tracks.length,
            recycled: parsed.recycled,
            cacheHit: true,
            durationMs: Date.now() - startedAt,
          });
          return NextResponse.json(parsed);
        }
      } catch {
        cacheHit = false;
      }
    }
  }

  const primaryResult = await fetchNextTracksWithMeta(
    {
      catalog: primaryCatalog,
      queue,
      history,
      cursor,
    },
    {
      userId,
      tags,
      limit,
    }
  );

  let expandedResult: typeof primaryResult | undefined;
  const shouldExpand = primaryResult.recycled || primaryResult.tracks.length < limit;

  if (shouldExpand) {
    const expandedTags = expandTags(tags, fallbackTags);

    if (expandedTags.length > tags.length) {
      const expandedLimit = primaryResult.recycled ? limit : Math.max(0, limit - primaryResult.tracks.length);

      if (expandedLimit > 0) {
        expandedResult = await fetchNextTracksWithMeta(
          {
            catalog: primaryCatalog,
            queue,
            history,
            cursor,
          },
          {
            userId,
            tags: expandedTags,
            limit: expandedLimit,
          }
        );
      }
    }
  }

  const combined = combineRefillResults({
    primary: primaryResult,
    expanded: expandedResult,
    limit,
  });

  if (cacheTtlSeconds > 0) {
    const cacheKey = buildPlaylistCacheKey({
      userId,
      tags,
      limit,
      knownTrackIds,
    });
    await getRedisClient().setex(cacheKey, cacheTtlSeconds, JSON.stringify(combined));
  }

  logInfo("playlist-generated", {
    userId,
    limit,
    known: knownTrackIds.length,
    returned: combined.tracks.length,
    recycled: combined.recycled,
    expandedUsed: Boolean(expandedResult),
    cacheHit,
    durationMs: Date.now() - startedAt,
  });

  return NextResponse.json(combined);
}
