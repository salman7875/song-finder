import { convertMp3ToWav, chunkWav } from "./utils/wav-file.js";
import {
  getFft,
  findPeaks,
  constellationMap,
} from "./utils/calculate-peaks.js";
import { storeSongs } from "./modules/store-songs/store-songs.services.js";

const lists = [
  { name: "aidm", path: "./assets/aidm.mp3", outPath: "./processed/aidm.wav" },
  { name: "bt", path: "./assets/bt.mp3", outPath: "./processed/bt.wav" },
  {
    name: "dhadkan",
    path: "./assets/dhadkan.mp3",
    outPath: "./processed/dhadkan.wav",
  },
  { name: "dmtd", path: "./assets/dmtd.mp3", outPath: "./processed/dmtd.wav" },
  { name: "mhma", path: "./assets/mhma.mp3", outPath: "./processed/mhma.wav" },
  {
    name: "saiyaara",
    path: "./assets/saiyaara.mp3",
    outPath: "./processed/saiyaara.wav",
  },
  {
    name: "sajni",
    path: "./assets/sajni.mp3",
    outPath: "./processed/sajni.wav",
  },
  {
    name: "shikwa",
    path: "./assets/shikwa.mp3",
    outPath: "./processed/shikwa.wav",
  },
  {
    name: "taare",
    path: "./assets/taare.mp3",
    outPath: "./processed/taare.wav",
  },
  { name: "tbd", path: "./assets/tbd.mp3", outPath: "./processed/tbd.wav" },
];

const uploadSongs = async () => {
  for (const list of lists) {
    await convertMp3ToWav(list.path, list.outPath);
    const { sampleRate, chunks } = chunkWav(list.outPath);
    const { spectogram } = getFft(chunks, sampleRate);
    console.log(spectogram);
    const peaks = findPeaks(spectogram);
    const map = constellationMap(peaks, list.name);
    storeSongs(map, `./store/data.ndjson`, { append: true });
  }
};

uploadSongs();
