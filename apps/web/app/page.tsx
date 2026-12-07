"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type IndexedSong = {
  id: number | string;
  songName: string;
};

type SongListResponse = {
  success?: boolean;
  data?: IndexedSong[];
  message?: string;
};

type CandidateMeta = {
  name?: string;
  url?: string;
};

type FingerprintCandidate = {
  songId: number | string;
  bestOffset: number;
  alignedCount: number;
  totalMatches: number;
  meta?: CandidateMeta;
};

type RetrieveData = {
  filename?: string;
  bestMatch?: FingerprintCandidate | null;
  candidates?: FingerprintCandidate[];
};

type RetrieveResponse = {
  success?: boolean;
  data?: RetrieveData;
  message?: string;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

function extractYouTubeId(input?: string): string | undefined {
  if (!input) return undefined;
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace("/", "").slice(0, 11) || undefined;
    }
    const vParam = parsed.searchParams.get("v");
    if (vParam) return vParam.slice(0, 11);
    const embedMatch = parsed.pathname.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
    if (embedMatch?.[1]) return embedMatch[1];
  } catch {
    return undefined;
  }
  return undefined;
}

export default function Home() {
  // Left section: indexed songs count + expandable list from GET /retrieve/list
  const [songs, setSongs] = useState<IndexedSong[]>([]);
  const [isLoadingSongs, setIsLoadingSongs] = useState(true);
  const [songsError, setSongsError] = useState<string | null>(null);
  const [isListVisible, setIsListVisible] = useState(false);

  // Center section: audio capture & GET /retrieve/
  const [isRecording, setIsRecording] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [status, setStatus] = useState("Ready to identify audio");
  const [retrieveError, setRetrieveError] = useState<string | null>(null);

  // Right panel: structured response from GET /retrieve/
  const [retrieveResult, setRetrieveResult] = useState<RetrieveData | null>(
    null,
  );
  const [showAllCandidates, setShowAllCandidates] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchIndexedSongs = useCallback(async (signal?: AbortSignal) => {
    setIsLoadingSongs(true);
    setSongsError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/retrieve/list`, {
        method: "GET",
        cache: "no-store",
        signal,
      });

      const data = (await response.json()) as SongListResponse;
      if (!response.ok || data.success === false) {
        throw new Error(
          data.message ?? `Failed to load indexed songs (${response.status})`,
        );
      }

      setSongs(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      setSongsError(
        error instanceof Error ? error.message : "Could not load song library.",
      );
    } finally {
      if (!signal?.aborted) {
        setIsLoadingSongs(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchIndexedSongs(controller.signal);
    return () => controller.abort();
  }, [fetchIndexedSongs]);

  useEffect(() => {
    if (!isRecording) {
      setSecondsElapsed(0);
      return;
    }

    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isRecording]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const triggerRetrieve = async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsRecording(true);
    setRetrieveError(null);
    setHasSearched(true);
    setShowAllCandidates(false);
    setStatus("Listening & querying /retrieve/...");

    try {
      const response = await fetch(`${API_BASE_URL}/retrieve/`, {
        signal: controller.signal,
      });

      const payload = (await response.json()) as RetrieveResponse;

      if (!response.ok || payload.success === false) {
        throw new Error(
          payload.message ?? `Retrieve failed (${response.status}).`,
        );
      }

      const data = payload.data ?? null;
      setRetrieveResult(data);

      const bestName = data?.bestMatch?.meta?.name;
      setStatus(
        bestName
          ? `Best match: ${bestName}`
          : data?.candidates?.length
            ? `Found ${data.candidates.length} candidates`
            : "No match returned",
      );
    } catch (error) {
      if ((error as Error).name === "AbortError") {
        setStatus("Stopped listening");
        return;
      }
      const message =
        error instanceof Error
          ? error.message
          : "Error calling /retrieve/ endpoint.";
      setRetrieveError(message);
      setRetrieveResult(null);
      setStatus("Could not complete retrieval");
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsRecording(false);
    }
  };

  const handleToggleListen = () => {
    if (isRecording) {
      abortControllerRef.current?.abort();
      setIsRecording(false);
      return;
    }
    void triggerRetrieve();
  };

  const progressPercent = Math.min((secondsElapsed / 15) * 100, 100);
  const bestMatch = retrieveResult?.bestMatch ?? null;
  const candidates = Array.isArray(retrieveResult?.candidates)
    ? retrieveResult.candidates
    : [];

  return (
    <main className="min-h-screen w-full bg-neutral-50 text-neutral-900 flex flex-col">
      <header className="w-full bg-white border-b border-neutral-200 px-6 md:px-10 py-4 flex items-center justify-between sticky top-0 z-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-bold tracking-tight uppercase text-neutral-900"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-neutral-900" />
          Song Finder
        </Link>
        <Link
          href="/upload"
          className="text-xs font-medium px-3.5 py-1.5 rounded-full border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-900 hover:text-white hover:border-neutral-900 transition-colors"
        >
          Upload Songs
        </Link>
      </header>

      <div className="flex-1 w-full max-w-8xl mx-auto grid grid-cols-1 lg:grid-cols-12">
        {/* Left Section: Song count + View list toggle from GET /retrieve/list */}
        <section className="lg:col-span-3 p-5 sm:p-6 bg-neutral-50 border-b lg:border-b-0 lg:border-r border-neutral-200 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Indexed Library
              </h2>
              <p className="text-[11px] font-mono text-neutral-400 mt-0.5">
                GET /retrieve/list
              </p>
            </div>

            <button
              type="button"
              onClick={() => void fetchIndexedSongs()}
              disabled={isLoadingSongs}
              className="text-xs font-medium px-2.5 py-1 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-50 cursor-pointer"
            >
              {isLoadingSongs ? "Loading..." : "Refresh"}
            </button>
          </div>

          {isLoadingSongs ? (
            <div className="rounded-xl bg-white border border-neutral-200/80 p-4 animate-pulse space-y-2">
              <div className="h-7 w-16 rounded bg-neutral-200" />
              <div className="h-4 w-32 rounded bg-neutral-100" />
            </div>
          ) : songsError ? (
            <div className="rounded-xl border border-red-200 bg-red-50/80 p-4 text-xs text-red-900 space-y-2">
              <p className="font-semibold">Failed to load songs</p>
              <p className="text-red-700">{songsError}</p>
              <button
                type="button"
                onClick={() => void fetchIndexedSongs()}
                className="font-semibold underline underline-offset-2 cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl bg-white border border-neutral-200/90 p-4 shadow-2xs flex items-center justify-between gap-3">
                <div>
                  <p className="text-2xl font-bold font-mono text-neutral-900 leading-none">
                    {songs.length}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1.5">
                    {songs.length === 1 ? "Song indexed" : "Songs indexed"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsListVisible((prev) => !prev)}
                  disabled={songs.length === 0}
                  className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                >
                  {isListVisible ? "Hide list" : "View list"}
                </button>
              </div>

              {isListVisible && (
                <ul className="space-y-2 overflow-y-auto max-h-[calc(100vh-16rem)] pr-1">
                  {songs.map((song) => (
                    <li
                      key={song.id}
                      className="rounded-xl bg-white border border-neutral-200/90 px-3.5 py-3 shadow-2xs hover:border-neutral-300 transition-colors"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 shrink-0 font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500">
                          #{song.id}
                        </span>
                        <p className="text-xs sm:text-sm font-medium text-neutral-800 leading-snug break-words">
                          {song.songName}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        {/* Center Section: Listen Action */}
        <section className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between bg-white lg:border-r border-neutral-200">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-600 text-xs font-medium mb-4">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isRecording ? "bg-red-600 animate-ping" : "bg-neutral-400"
                }`}
              />
              {isRecording ? `Live Capture • ${secondsElapsed}s` : "Standby"}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
              Identify any track playing around you.
            </h1>
            <p className="mt-3 text-sm text-neutral-500 leading-relaxed">
              Play music on your system and tap{" "}
              <span className="font-medium text-neutral-800">Listen</span>. Keep
              the audio playing for at least{" "}
              <span className="font-medium text-neutral-800">15 seconds</span>{" "}
              for an accurate acoustic fingerprint match.
            </p>
          </div>

          <div className="my-10 py-10 px-6 rounded-2xl border border-neutral-200/80 bg-neutral-50/70 flex flex-col items-center justify-center text-center relative overflow-hidden">
            <div className="h-8 flex items-center justify-center gap-1.5 mb-6">
              {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
                <span
                  key={bar}
                  style={{
                    animationDelay: `${bar * 120}ms`,
                  }}
                  className={`w-1 rounded-full transition-all duration-300 ${
                    isRecording
                      ? "bg-red-600 animate-bounce h-7"
                      : "bg-neutral-300 h-2"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleToggleListen}
              className={`group relative inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full text-sm font-semibold tracking-wide transition-all duration-200 cursor-pointer shadow-sm ${
                isRecording
                  ? "bg-red-600 text-white hover:bg-red-700 ring-4 ring-red-600/20"
                  : "bg-neutral-900 text-white hover:bg-neutral-800 hover:scale-[1.02] active:scale-[0.98]"
              }`}
            >
              {isRecording ? (
                <>
                  <span className="h-2.5 w-2.5 rounded-sm bg-white" />
                  Stop Listening
                </>
              ) : (
                <>
                  <svg
                    className="w-4 h-4 fill-current"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15a.998.998 0 0 0-.98-.85c-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z" />
                  </svg>
                  Start Listening
                </>
              )}
            </button>

            <p className="mt-4 text-sm font-medium text-neutral-700">
              {status}
            </p>

            <div className="w-full max-w-xs mt-5 space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono text-neutral-500">
                <span>Sample Progress</span>
                <span>
                  {secondsElapsed >= 15
                    ? "Minimum reached"
                    : `${secondsElapsed}s / 15s`}
                </span>
              </div>
              <div className="h-1.5 w-full bg-neutral-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ease-out rounded-full ${
                    secondsElapsed >= 10 ? "bg-emerald-600" : "bg-neutral-900"
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Right Panel: bestMatch & candidates from GET /retrieve/ */}
        <aside className="lg:col-span-5 p-6 sm:p-8 bg-neutral-50 border-t lg:border-t-0 border-neutral-200 overflow-y-auto max-h-[calc(100vh-4.1rem)]">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Match Results
              </h2>
              <p className="text-[11px] font-mono text-neutral-400 mt-0.5">
                GET /retrieve/
              </p>
            </div>
            {retrieveResult?.filename && (
              <span
                title={retrieveResult.filename}
                className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-white border border-neutral-200 text-neutral-600 truncate max-w-[190px]"
              >
                {retrieveResult.filename}
              </span>
            )}
          </div>

          {isRecording ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-neutral-800">
                Matching audio fingerprint...
              </p>
              <p className="text-xs text-neutral-500">
                Waiting for response from /retrieve/
              </p>
            </div>
          ) : retrieveError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50/80 p-6 text-red-950 space-y-2">
              <p className="text-sm font-semibold text-red-900">
                Retrieval Error
              </p>
              <p className="text-xs text-red-800">{retrieveError}</p>
            </div>
          ) : bestMatch ? (
            <div className="space-y-6">
              <BestMatchCard candidate={bestMatch} />

              {candidates.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                      Candidates ({candidates.length})
                    </h3>
                    {candidates.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setShowAllCandidates((prev) => !prev)}
                        className="text-xs font-medium text-neutral-700 hover:text-neutral-950 underline underline-offset-2 cursor-pointer"
                      >
                        {showAllCandidates ? "Show top 2" : "Show all"}
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {(showAllCandidates
                      ? candidates
                      : candidates.slice(0, 2)
                    ).map((candidate, index) => (
                      <CandidateRow
                        key={`${candidate.songId}-${candidate.bestOffset}-${index}`}
                        candidate={candidate}
                        rank={index + 1}
                        isBest={candidate.songId === bestMatch.songId}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
              <p className="text-sm font-medium text-neutral-800">
                {hasSearched
                  ? "No Best Match Found"
                  : "Awaiting Listen Trigger"}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                {hasSearched
                  ? "No matching track was returned for this audio sample."
                  : "Click Start Listening to query /retrieve/ and view matches here."}
              </p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}

const BestMatchCard = ({ candidate }: { candidate: FingerprintCandidate }) => {
  const title = candidate.meta?.name ?? `Song #${candidate.songId}`;
  const videoId = extractYouTubeId(candidate.meta?.url);

  return (
    <article className="bg-white rounded-2xl border border-neutral-200/90 p-5 shadow-xs space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70 mb-2">
            Best Match • Song #{candidate.songId}
          </span>
          <h3 className="text-sm sm:text-base font-bold text-neutral-900 leading-snug break-words">
            {title}
          </h3>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2 rounded-xl bg-neutral-50 border border-neutral-200/70 p-3 text-center">
        <div>
          <dt className="text-[10px] uppercase tracking-wider text-neutral-400">
            Aligned
          </dt>
          <dd className="text-sm font-mono font-bold text-neutral-900 mt-0.5">
            {candidate.alignedCount}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-wider text-neutral-400">
            Total Hits
          </dt>
          <dd className="text-sm font-mono font-bold text-neutral-900 mt-0.5">
            {candidate.totalMatches}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-wider text-neutral-400">
            Offset
          </dt>
          <dd className="text-sm font-mono font-bold text-neutral-900 mt-0.5">
            {candidate.bestOffset}
          </dd>
        </div>
      </dl>

      {videoId && (
        <div className="aspect-video w-full overflow-hidden rounded-xl bg-neutral-100 border border-neutral-200/60">
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            title={title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      )}

      {candidate.meta?.url && (
        <div className="pt-1 flex justify-end">
          <a
            href={candidate.meta.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-neutral-600 hover:text-neutral-900 underline underline-offset-4"
          >
            Watch on YouTube ↗
          </a>
        </div>
      )}
    </article>
  );
};

const CandidateRow = ({
  candidate,
  rank,
  isBest,
}: {
  candidate: FingerprintCandidate;
  rank: number;
  isBest: boolean;
}) => {
  const title = candidate.meta?.name ?? `Song #${candidate.songId}`;

  return (
    <div
      className={`rounded-xl border p-3.5 bg-white transition-colors ${
        isBest ? "border-emerald-300/90" : "border-neutral-200/80"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <span className="mt-0.5 shrink-0 font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-600">
            #{rank}
          </span>
          <p className="text-xs font-semibold text-neutral-800 leading-snug break-words">
            {title}
          </p>
        </div>
        {isBest && (
          <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
            Top
          </span>
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-neutral-500">
        <span>Aligned: {candidate.alignedCount}</span>
        <span>Hits: {candidate.totalMatches}</span>
        <span>Offset: {candidate.bestOffset}</span>
        {candidate.meta?.url && (
          <a
            href={candidate.meta.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-sans font-medium text-neutral-700 hover:text-neutral-950 underline underline-offset-2"
          >
            YouTube ↗
          </a>
        )}
      </div>
    </div>
  );
};
