import fs from "fs";
import nodeWav from "node-wav";
import ffmpeg from "fluent-ffmpeg";
import windowing from "fft-windowing";

const CHUNK_SIZE = 1024;
const overlap = Math.floor(CHUNK_SIZE / 4);
const step = CHUNK_SIZE - overlap;

const convertMp3ToWav = async (audioPath, outDir = "./processed/dmtd.wav") => {
  return new Promise((resolve, reject) => {
    ffmpeg(audioPath)
      .audioCodec("pcm_s16le")
      .audioFrequency(8192)
      .audioChannels(1)
      .output(outDir)
      .on("end", () => resolve("Done"))
      .on("error", (err) => reject(err))
      .run();
  });
};

const chunkWav = (wavFilePath) => {
  const buffer = fs.readFileSync(wavFilePath);
  const { sampleRate, channelData } = nodeWav.decode(buffer);

  const samples = channelData[0];
  const chunks = [];

  for (let i = 0; i < samples.length; i += step) {
    const slice = samples.subarray(i, i + CHUNK_SIZE);

    const frame = new Float32Array(CHUNK_SIZE);
    frame.set(slice);

    const windowed = windowing.hamming(frame, 0.5);
    chunks.push(windowed);
  }

  return { chunks, sampleRate };
};

export { convertMp3ToWav, chunkWav };