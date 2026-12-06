import type { Request, Response } from "express";
import { createClipProcessor } from "../../libs/audio.js";
import { chunkWav } from "../../utils/wav-file.js";
import {
  constellationMap,
  findPeaks,
  getFft,
} from "../../utils/calculate-peaks.js";
import { db } from "../../prisma/db.js";
import type { ClipAnchor, SongHashMatch } from "./retrieve-songs.types.js";
import { retrieveSongService } from "./retrieve-songs.services.js";

const retrieveSongs = async (req: Request, res: Response) => {
  let outputPath: string | undefined;

  try {
    const { promise, stop } = createClipProcessor();
    const timer = setTimeout(() => {
      stop();
    }, 15 * 1000);

    let filename: string;
    try {
      ({ filename, outputPath } = await promise);
    } finally {
      clearTimeout(timer);
    }

    const { sampleRate, chunks } = chunkWav(outputPath);
    const { spectogram } = getFft(chunks, sampleRate);
    const peaks = findPeaks(spectogram);
    const clipIndex: Record<string, ClipAnchor[]> = constellationMap(
      peaks,
      "anon",
    );
    const clipHashes = Object.keys(clipIndex);

    if (clipHashes.length === 0) {
      return res.status(200).json({
        success: true,
        data: { filename, matches: [] },
      });
    }

    const matching: SongHashMatch[] = await db.orm.public.SongHash.where((sh) =>
      sh.songHash.in(clipHashes),
    ).all();

    const rankedSongs = retrieveSongService.rankSongsByOffset(
      clipIndex,
      matching,
    );
    const finalSongs =
      await retrieveSongService.attachSongMetadata(rankedSongs);

    return res.status(200).json({
      success: true,
      data: {
        filename,
        bestMatch: finalSongs[0] ?? null,
        candidates: finalSongs.slice(0, 5),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return res.status(500).json({ success: false, message });
  }
};

const getSongList = async (req: Request, res: Response) => {
  try {
    const songs = await db.orm.public.Song.select("id", "songName").all();
    res.status(200).json({ success: true, data: songs });
  } catch (error) {
    res.status(500).json({ success: false, message: error });
  }
};

export const retrieveSongController = { retrieveSongs, getSongList };
