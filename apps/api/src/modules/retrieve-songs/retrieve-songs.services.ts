import { db } from "../../prisma/db.js";
import type {
  ClipAnchor,
  EnrichedSongScore,
  SongHashMatch,
  SongMeta,
  SongScore,
} from "./retrieve-songs.types.js";

const OFFSET_BUCKET_SECONDS = 0.05;

const bucketOffset = (offset: number): number => {
  return Math.round(offset / OFFSET_BUCKET_SECONDS) * OFFSET_BUCKET_SECONDS;
};

const rankSongsByOffset = (
  clipIndex: Record<string, ClipAnchor[]>,
  matches: SongHashMatch[],
): SongScore[] => {
  const matchesByHash = new Map<string, SongHashMatch[]>();
  for (const m of matches) {
    const list = matchesByHash.get(m.songHash) ?? [];
    list.push(m);
    matchesByHash.set(m.songHash, list);
  }

  const offsetHistogram = new Map<number, Map<number, number>>();
  const totalMatchesBySong = new Map<number, number>();

  for (const [hash, clipOccurrences] of Object.entries(clipIndex)) {
    const dbMatches = matchesByHash.get(hash);
    if (!dbMatches?.length) continue;

    for (const clip of clipOccurrences) {
      for (const dbMatch of dbMatches) {
        const rawOffset = dbMatch.anchorTime - clip.anchorTime;
        const bin = bucketOffset(rawOffset);

        let songBins = offsetHistogram.get(dbMatch.songId);
        if (!songBins) {
          songBins = new Map<number, number>();
          offsetHistogram.set(dbMatch.songId, songBins);
        }
        songBins.set(bin, (songBins.get(bin) ?? 0) + 1);
        totalMatchesBySong.set(
          dbMatch.songId,
          (totalMatchesBySong.get(dbMatch.songId) ?? 0) + 1,
        );
      }
    }
  }

  const ranked: SongScore[] = [];
  for (const [songId, bins] of offsetHistogram.entries()) {
    let bestOffset = 0;
    let alignedCount = 0;

    for (const [bin, count] of bins.entries()) {
      if (count > alignedCount) {
        alignedCount = count;
        bestOffset = bin;
      }
    }

    ranked.push({
      songId,
      bestOffset,
      alignedCount,
      totalMatches: totalMatchesBySong.get(songId) ?? alignedCount,
    });
  }

  ranked.sort(
    (a, b) =>
      b.alignedCount - a.alignedCount || b.totalMatches - a.totalMatches,
  );

  return ranked;
};

const attachSongMetadata = async (
  rankedSongs: SongScore[],
): Promise<EnrichedSongScore[]> => {
  if (rankedSongs.length === 0) {
    return [];
  }

  const songIds = rankedSongs.map((rs) => rs.songId);
  const songMetaRows = await db.orm.public.Song.where((s) =>
    s.id.in(songIds),
  ).all();

  const songMetaMap = new Map<number, SongMeta>();
  for (const sm of songMetaRows) {
    songMetaMap.set(sm.id, {
      name: sm.songName,
      url: sm.videoUrl ?? "",
    });
  }

  return rankedSongs.map((rs) => ({
    ...rs,
    meta: songMetaMap.get(rs.songId) ?? null,
  }));
};

export const retrieveSongService = {
  bucketOffset,
  rankSongsByOffset,
  attachSongMetadata,
};
