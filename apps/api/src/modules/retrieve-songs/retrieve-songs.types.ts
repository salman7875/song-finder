export type ClipAnchor = {
  anchorTime: number;
};

export type SongHashMatch = {
  songId: number;
  songHash: string;
  anchorTime: number;
};

export type SongScore = {
  songId: number;
  bestOffset: number;
  alignedCount: number;
  totalMatches: number;
};

export type SongMeta = {
  name: string;
  url: string;
};

export type EnrichedSongScore = SongScore & {
  meta: SongMeta | null;
};