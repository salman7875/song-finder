import type { Request, Response } from "express";
import fs from 'fs/promises'

import { generateSignedUrl } from "../../libs/signed-url.js";
import { createObjectCommand, getObjectCommand } from "../../libs/object.js";
import { ytdlpService } from "../../libs/yt-dlp.js";
import { chunkWav, convertMp3ToWav } from "../../utils/wav-file.js";
import path from "path";
import {
  constellationMap,
  findPeaks,
  getFft,
} from "../../utils/calculate-peaks.js";
import { db } from "../../prisma/db.js";

const getUploadUrl = async (req: Request, res: Response) => {
  try {
    const { filename, fileType } = req.body;
    const s3Key = `uploads/${Date.now()}/${filename}`;
    const cmd = createObjectCommand({
      bucketName: "my-bucket",
      key: s3Key,
      contentType: fileType,
    });
    let uploadUrl = await generateSignedUrl(cmd);

    if (process.env.NODE_ENV !== "production" && process.env.AWS_ENDPOINT_URL) {
      uploadUrl = uploadUrl.replace(
        "http://floci:4566",
        `http://localhost:${process.env.PORT}`,
      );
    }
    res.status(200).json({
      success: true,
      message: "Signed Url Generated",
      data: { url: uploadUrl, key: s3Key },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err,
    });
  }
};

const uploadSong = async (req: Request, res: Response) => {
  try {
    const { url } = req.body;
    let { result, fileName } = await ytdlpService.downloadMedia(url);
    fileName = fileName.replace(".%(ext)s", ".mp3");
    const mp3Path = path.resolve(
      import.meta.dirname,
      `../../../assets/${fileName}`,
    );
    fileName = fileName.replace(".mp3", ".wav");
    const wavPath = path.resolve(
      import.meta.dirname,
      `../../../processed/${fileName}`,
    );

    await convertMp3ToWav(mp3Path, wavPath);
    const { chunks, sampleRate } = chunkWav(wavPath);
    const { spectogram } = getFft(chunks, sampleRate);
    const peaks = findPeaks(spectogram);
    const indexes = constellationMap(
      peaks,
      `${result.info[0]?.title ?? "testing"}`,
    );

    if (!result || !result.info.at(0)) {
      return res
        .status(400)
        .json({ success: false, message: "Something Went wrong!" });
    }

    const payload = {
      songName:
        result.info.at(0)?.title || result.info.at(0)?.fulltitle || "Random",
      videoUrl: result.info[0]?.webpage_url ?? "random",
      updatedAt: new Date(),
    };

    const song = await db.orm.public.Song.create(payload);
    const batchSize = 50;
    let batch = [];

    for (const [hashKey, metadatas] of Object.entries(indexes)) {
      for (const metadata of metadatas) {
        batch.push({
          songId: song.id,
          songHash: hashKey,
          anchorTime: metadata.anchorTime,
          updatedAt: new Date(),
        });

        if (batch.length === batchSize) {
          await db.orm.public.SongHash.createAll(batch);
          batch = [];
        }
      }
    }

    if (batch.length) {
      await db.orm.public.SongHash.createAll(batch);
      batch = []
    }

    await fs.unlink(mp3Path)

    res.status(200).json({ success: true, data: "Song added to DB!" });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      error: err,
    });
  }
};

export const storeSongController = { getUploadUrl, uploadSong };
