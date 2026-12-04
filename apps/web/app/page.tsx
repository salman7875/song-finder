"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type MatchResult = {
  title: string;
  artist: string;
  confidence: number;
  youtubeEmbedId?: string;
};

const dummyMatch: MatchResult[] = [
  {
    artist: "Alka Yagnik",
    title: "Dil Mera Tod Diya Usne",
    confidence: 95,
    youtubeEmbedId: "co7gJJHf6IQ",
  },
  {
    artist: "Alka Yagnik",
    title: "No time left",
    confidence: 15,
    youtubeEmbedId: "co7gJJHf6IQse",
  },
];

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [matches, setMatches] = useState<MatchResult[]>(dummyMatch);
  const [status, setStatus] = useState("Ready to identify audio");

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

  const handleToggleListen = () => {
    const nextState = !isRecording;
    setIsRecording(nextState);
    setStatus(
      nextState ? "Listening to system audio..." : "Ready to identify audio",
    );
  };

  const progressPercent = Math.min((secondsElapsed / 10) * 100, 100);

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
          + Upload Songs
        </Link>
      </header>

      <div className="flex-1 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12">
        <section className="lg:col-span-7 xl:col-span-8 p-6 sm:p-10 md:p-14 lg:border-r border-neutral-200 flex flex-col justify-between bg-white">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-600 text-xs font-medium mb-4">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isRecording ? "bg-red-600 animate-ping" : "bg-neutral-400"
                }`}
              />
              {isRecording ? `Live Capture • ${secondsElapsed}s` : "Standby"}
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900">
              Identify any track playing around you.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-neutral-500 leading-relaxed">
              Play music on your system and tap{" "}
              <span className="font-medium text-neutral-800">Listen</span>. Keep
              the audio playing for at least{" "}
              <span className="font-medium text-neutral-800">10 seconds</span>{" "}
              for an accurate acoustic fingerprint match.
            </p>
          </div>

          <div className="my-12 py-10 px-6 rounded-2xl border border-neutral-200/80 bg-neutral-50/70 flex flex-col items-center justify-center text-center relative overflow-hidden">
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
              className={`group relative inline-flex items-center justify-center gap-3 px-9 py-4 rounded-full text-sm font-semibold tracking-wide transition-all duration-200 cursor-pointer shadow-sm ${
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
                  {secondsElapsed >= 10
                    ? "Minimum reached"
                    : `${secondsElapsed}s / 10s`}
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

          <p className="text-xs text-neutral-400">
            Tip: Ensure system volume is turned up and background noise is
            minimal.
          </p>
        </section>

        <aside className="lg:col-span-5 xl:col-span-4 p-6 sm:p-10 bg-neutral-50 border-t lg:border-t-0 border-neutral-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Match Results
            </h2>
            <span className="text-xs font-mono text-neutral-400">
              {matches.length} {matches.length === 1 ? "track" : "tracks"}
            </span>
          </div>

          {matches.length > 0 ? (
            <div className="space-y-5">
              {matches.map((match) => (
                <MatchItem key={match.title} match={match} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
              <p className="text-sm font-medium text-neutral-800">
                No Matches Found
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Try listening again for at least 10 seconds.
              </p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}

const MatchItem = ({ match }: { match: MatchResult }) => {
  return (
    <article className="bg-white rounded-2xl border border-neutral-200/90 p-5 shadow-xs space-y-4 transition hover:border-neutral-300">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-neutral-900 leading-snug">
            {match.title}
          </h3>
          <p className="text-sm text-neutral-500 mt-0.5">{match.artist}</p>
        </div>

        <span className="shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
          {match.confidence}% Match
        </span>
      </div>

      <div className="aspect-video w-full overflow-hidden rounded-xl bg-neutral-100 border border-neutral-200/60">
        <iframe
          src={`https://www.youtube.com/embed/${
            match.youtubeEmbedId || "co7gJJHf6IQ"
          }?start=10`}
          title={`${match.title} - ${match.artist}`}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    </article>
  );
};
