"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type MatchResult = {
  title: string;
  artist: string;
  confidence: number;
} | null;

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [match, setMatch] = useState<MatchResult>({ artist: "Alka Yagnik", title: "Dil Mera Tod Diya usne", confidence: 95 });
  const [status, setStatus] = useState("Idle");

  useEffect(() => {
    if (!isRecording) return
    let timer = setInterval(() => {
      setSecondsLeft((prev) => prev + 1)
    }, 1000);

    return () => {
      clearInterval(timer);
    }
  }, [isRecording]);

  return (
    <main className="min-h-screen w-full bg-white text-neutral-900">
      <header className="w-full border-b border-neutral-200 px-6 py-4 flex items-center justify-between">
        <Link href={"/"} className="text-sm font-semibold tracking-tight uppercase">Song Finder</Link>
        <Link href={"/upload"} className="text-xs font-mono text-neutral-500">
          Upload Songs
        </Link>
      </header>
      <div className="w-full min-h-screen grid grid-cols-1 md:grid-cols-12">
        <section className="md:col-span-8 px-8 py-10 md:px-12 md:py-12 md:border-r md:border-neutral-200 flex flex-col justify-between gap-10">
          <div className="space-y-8">
            <header className="border-b border-neutral-200 pb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">
                  
                </h1>
                <p className="mt-1.5 text-sm text-neutral-600">
                  Play music on your system and press the "Listen" button to identify the song. The app will listen for atleast 10 seconds and then display the match if found.
                </p>
              </div>
              <span className="text-xs uppercase tracking-wider text-neutral-500">
                {isRecording ? `Listening (${secondsLeft}s)` : "Idle"}
              </span>
            </header>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => {
                    setIsRecording(!isRecording)
                    setStatus(isRecording ? "Idle" : "Listening...")
                  }}
                  className={`px-7 py-3 text-sm font-medium border transition cursor-pointer ${
                    isRecording
                      ? "border-red-700 bg-red-700 text-white hover:bg-red-800"
                      : "border-neutral-900 bg-neutral-900 text-white hover:bg-neutral-800"
                  }`}
                >
                  {isRecording ? "Stop" : "Listen"}
                </button>
                <p className="text-sm font-medium text-neutral-800">{status}</p>
              </div>

              {/* <div className="w-full space-y-2">
                <div
                    className="h-full bg-neutral-900 transition-all duration-300"
                    style={{ width: `${isRecording ? Math.max(15, progressPercent) : 0}%` }}
                  />
                </div> */}
            </div>

            
          </div>
        </section>

        <aside className="md:col-span-4 px-8 py-10 md:px-10 md:py-12 border-t md:border-t-0 border-neutral-200">
          {match && (
              <div className="border-t border-neutral-200 pt-6 space-y-1.5">
                <p className="text-xs uppercase tracking-wider text-neutral-500">
                  Match Found ({match.confidence}%)
                </p>
                <p className="text-lg font-semibold text-neutral-900">{match.title}</p>
                <p className="text-sm text-neutral-700">{match.artist}</p>
              </div>
            )}
        </aside>
      </div>
    </main>
  );
}