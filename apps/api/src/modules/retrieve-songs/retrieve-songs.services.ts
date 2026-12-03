import fs from "fs";
import readline from "readline";

import { createClipProcessor } from "../../libs/audio.js";
import {
  getFft,
  findPeaks,
  constellationMap,
} from "../../utils/calculate-peaks.js";
import { chunkWav } from "../../utils/wav-file.js";

const STORE_PATH = "./store/data.ndjson";

type ConstellationT = Record<string, { songName: string; anchorTime: number }[]>

const retrieveSongs = async (filePath: string = STORE_PATH) => {
  const records: ConstellationT =
    {};

  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity,
  });

  for await (const line of rl) {
    const trimmed = line.trim();
    if (trimmed) {
      try {
        const { hash, songName, anchorTime } = JSON.parse(trimmed);
        if (!records[hash]) {
          records[hash] = [];
        }
        records[hash].push({ songName, anchorTime });
      } catch (error: unknown) {
        if (error instanceof Error) {
          console.log(`Failed to parse line: ${error.message}`);
        } else {
          console.log(`Failed to parse line: ${error}`);
        }
      }
    }
  }

  const clip = createClipProcessor();
  const timer = setTimeout(() => {
    console.log("Time limit reached, stopping");
    clip.stop();
  }, 20_000);
  const { filename } = await clip.promise;
  const { sampleRate, chunks } = chunkWav(`./processed/${filename}`);
  const { spectogram } = getFft(chunks, sampleRate);
  const peaks = findPeaks(spectogram);
  const anchorConstellationMap = constellationMap(peaks, "dmtd");
  const songOffsetVotes = new Map();

  for (const [hash, clipEntries] of Object.entries(anchorConstellationMap)) {
    const indexEntries = records[hash];
    if (!indexEntries) continue;

    const clipList = Array.isArray(clipEntries) ? clipEntries : [clipEntries];

    for (const clipEntry of clipList) {
      const clipTime = clipEntry.anchorTime;

      for (const songEntry of indexEntries) {
        const rawOffset = songEntry.anchorTime - clipTime;

        if (!songOffsetVotes.has(songEntry.songName)) {
          songOffsetVotes.set(songEntry.songName, new Map());
        }

        const offSetMap = songOffsetVotes.get(songEntry.songName);
        for (let d = -1; d <= 1; d++) {
          const bucket = rawOffset + d;
          offSetMap.set(bucket, (offSetMap.get(bucket) || 0) + 1);
        }
      }
    }
  }

  const results = [];
  for (const [songName, offSetMap] of songOffsetVotes.entries()) {
    let bestOffSet = null;
    let maxVotes = 0;

    for (const [offset, count] of offSetMap.entries()) {
      if (count > maxVotes) {
        maxVotes = count;
        bestOffSet = offset;
      }
    }
    results.push({ songName, bestOffSet, votes: maxVotes });
  }

  console.log(results.sort((a, b) => b.votes - a.votes));
  return results.sort((a, b) => b.votes - a.votes);
};

export { retrieveSongs };
