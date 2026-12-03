import fs from "fs";
import path from "path";
import { PassThrough } from "stream";
import Loopback from "loopback-capture";
import ffmpeg from "fluent-ffmpeg";

type ClipResponse = {
  stop: () => void;
  promise: Promise<ClipResult>;
};
type ClipResult = { filename: string; outputPath: string };

const createClipProcessor = (): ClipResponse => {
  const tmpFile = `${Date.now()}-${Math.floor(Math.random() * 1e6)}.wav`;
  const outputDir = path.resolve("./processed");
  fs.mkdirSync(outputDir, { recursive: true });
  const outputPath = path.join(outputDir, tmpFile);

  const pcmStream = new PassThrough();
  const capture = new Loopback.LoopbackCapture();

  let settled = false;
  let stopping = false;

  const stopCapture = () => {
    if (stopping || settled) return;
    stopping = true;
    process.removeListener("SIGINT", handleSigint);

    try {
      capture.stop();
    } catch {}

    if (!pcmStream.writableEnded && !pcmStream.destroyed) {
      pcmStream.end();
    }
  };

  const handleSigint = () => {
    console.log("\nStopping capture...");
    stopCapture();
  };

  const promise: Promise<ClipResult> = new Promise((resolve, reject) => {
    const settleResolve = () => {
      if (settled) return;
      settled = true;
      process.removeListener("SIGINT", handleSigint);
      resolve({ filename: tmpFile, outputPath });
    };

    const settleReject = (err: unknown) => {
      if (settled) return;
      settled = true;
      process.removeListener("SIGINT", handleSigint);
      reject(err);
    };

    ffmpeg({ source: pcmStream })
      .inputOptions(["-f s16le", "-ar 48000", "-ac 2"])
      .audioCodec("pcm_s16le")
      .audioFrequency(8192)
      .audioChannels(1)
      .format("wav")
      .output(outputPath)
      .on("start", (cmdLine) => {
        console.log("FFmpeg started:", cmdLine);
      })
      .on("progress", (progress) => {
        console.log(progress);
      })
      .on("error", (err) => {
        console.error("FFmpeg error:", err.message);
        settleReject(err);
      })
      .on("end", () => {
        console.log("Saved WAV cleanly to:", outputPath);
        settleResolve();
      })
      .run();

    process.on("SIGINT", handleSigint);

    try {
      capture.startSystemAudio((chunk) => {
        if (
          !settled &&
          !stopping &&
          !pcmStream.destroyed &&
          !pcmStream.writableEnded
        ) {
          pcmStream.write(chunk);
        }
      });
    } catch (err) {
      settleReject(err);
    }
  });

  return {
    stop: stopCapture,
    promise,
  };
};

export { createClipProcessor };
