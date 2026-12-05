import { YtDlp, type ArgsOptions } from "ytdlp-nodejs";
import fs from "fs";
import path from "path";

const ytdlp = new YtDlp();

type AudioFormat =
  "aac" | "flac" | "mp3" | "m4a" | "opus" | "vorbis" | "wav" | "alac";

const ASSETS_DIR = path.resolve(import.meta.dirname, "../../assets");

const downloadAudio = async (
  url: string,
  audioFormat: AudioFormat = "mp3",
  options: ArgsOptions = {},
) => {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const result = await ytdlp.downloadAudio(url, audioFormat, options);
  return result;
};

const downloadMedia = async (url: string) => {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });

  const fileName = `${Date.now()}.%(ext)s`
  const outputTemplate = path.join(ASSETS_DIR, fileName);
  const result = await ytdlp
    .download(url)
    .filter("audioonly")
    .type("mp3")
    .quality("720p")
    .setOutputTemplate(outputTemplate)
    .on("progress", (p) => console.log(p.percentage_str))
    .on("error", (e) => console.log(e));
    return {result, fileName}
};

export const ytdlpService = { downloadAudio, downloadMedia };
