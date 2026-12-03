import shortTimeFT from "stft";
import crypto from "crypto";

const getFft = (chunks, sampleRate) => {
  const FRAME_SIZE = 1024;
  const spectogram = [];

  function onFreq(re, im) {
    const magnitude = new Float32Array(Math.floor(re.length / 2));
    for (let i = 0; i < Math.floor(re.length / 2); i++) {
      magnitude[i] = Math.hypot(re[i], im[i]);
    }
    spectogram.push(magnitude);
  }

  const stft = shortTimeFT(1, FRAME_SIZE, onFreq, {
    hop_size: FRAME_SIZE,
    window_func: () => 1,
  });

  for (const chunk of chunks) {
    stft(chunk);
  }

  return { spectogram, sampleRate };
};

const findPeaks = (spectogram, options = {}) => {
  const {
    timeRadius = 1,
    freqRadius = 1,
    minMagnitude = 2.0,
    bands = [
      [0, 10],
      [10, 20],
      [20, 40],
      [40, 80],
      [80, 160],
      [160, 511],
    ],
  } = options;

  const peaks = [];
  const numFrames = spectogram.length;

  for (let t = 0; t < numFrames; t++) {
    const currentFrame = spectogram[t];

    for (const [bandStart, bandEnd] of bands) {
      let bestPeak = null;

      for (let f = bandStart; f < Math.min(bandEnd, currentFrame.length); f++) {
        const val = currentFrame[f];
        if (val < minMagnitude) continue;

        let isLocalMax = true;

        for (
          let dt = Math.max(0, t - timeRadius);
          dt <= Math.min(numFrames - 1, t + timeRadius);
          dt++
        ) {
          const neighbourFrame = spectogram[dt];
          for (
            let df = Math.max(0, f - freqRadius);
            df <= Math.min(neighbourFrame.length - 1, f + freqRadius);
            df++
          ) {
            if (dt === t && df === f) continue;
            if (neighbourFrame[df] >= val) {
              isLocalMax = false;
              break;
            }
          }
          if (!isLocalMax) break;
        }

        if (isLocalMax && (!bestPeak || val > bestPeak.magnitude)) {
          bestPeak = { timeIndex: t, freqBin: f, magnitude: val };
        }
      }

      if (bestPeak) {
        peaks.push(bestPeak);
      }
    }
  }

  return peaks;
}

const constellationMap = (peaks, songName = "dmtd", options = {}) => {
  const { fanOut = 3, minDelta = 1, maxDelta = 40 } = options;
  const index = {};

  for (let i = 0; i < peaks.length; i++) {
    const anchor = peaks[i];
    const t1 = anchor.timeIndex;
    const f1 = anchor.freqBin;
    let pairs = 0;

    for (let j = i + 1; j < peaks.length; j++) {
      if (pairs >= fanOut) break;

      const target = peaks[j];
      const t2 = target.timeIndex;
      const delta = t2 - t1;

      if (delta < minDelta) continue;
      if (delta > maxDelta) break;

      const f2 = target.freqBin;
      const key = `${f1}:${f2}:${delta}`;
      const hash = crypto.createHash("sha256").update(key).digest("hex");

      if (!index[hash]) {
        index[hash] = [];
      }

      index[hash].push({ songName, anchorTime: t1 });
      pairs += 1;
    }
  }

  return index;
}

export { getFft, findPeaks, constellationMap };
