"use client";

import Link from "next/link";
import React, { useState } from "react";

const UploadPage = () => {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setIsLoading(true);
  };

  return (
    <main className="min-h-screen w-full bg-neutral-50 text-neutral-900 flex flex-col justify-between selection:bg-neutral-900 selection:text-white">
      <header className="w-full bg-white border-b border-neutral-200 px-6 md:px-10 py-4 flex items-center justify-between sticky top-0 z-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-bold tracking-tight uppercase text-neutral-900"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-neutral-900" />
          Song Finder
        </Link>
        <Link
          href="/"
          className="text-xs font-medium px-3.5 py-1.5 rounded-full border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-900 hover:text-white hover:border-neutral-900 transition-colors"
        >
          ← Back to Finder
        </Link>
      </header>

      <div className="w-full max-w-2xl mx-auto px-6 py-12 sm:py-16">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-red-50 border border-red-200/70 text-red-700 text-xs font-medium mb-4">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
            Source: YouTube
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900">
            Add track to library
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-neutral-500 leading-relaxed">
            Paste a public YouTube link below. We will extract the audio,
            generate its acoustic fingerprint, and index it automatically.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-neutral-200/90 p-6 sm:p-8 shadow-xs">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="url"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-2"
              >
                YouTube Video URL
              </label>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-neutral-400">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                      />
                    </svg>
                  </div>

                  <input
                    type="url"
                    name="url"
                    id="url"
                    required
                    disabled={isLoading}
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full pl-10 pr-9 py-3 text-sm bg-neutral-50/70 text-neutral-900 placeholder:text-neutral-400 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 disabled:opacity-60 transition-all"
                  />

                  {url && !isLoading && (
                    <button
                      type="button"
                      onClick={() => setUrl("")}
                      aria-label="Clear URL"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    >
                      <svg
                        className="w-4 h-4"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!url.trim() || isLoading}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 active:scale-[0.99] disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap shadow-xs"
                >
                  {isLoading ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      Processing...
                    </>
                  ) : (
                    "Upload Track"
                  )}
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
              <span>Supports standard watch, Shorts, and youtu.be links</span>
              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-600">
                  MP4
                </span>
                <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-600">
                  WEBM
                </span>
              </div>
            </div>
          </form>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              step: "01",
              title: "Fetch Stream",
              desc: "Downloads public audio track",
            },
            {
              step: "02",
              title: "Fingerprint",
              desc: "Extracts frequency peaks",
            },
            {
              step: "03",
              title: "Index Song",
              desc: "Ready for live recognition",
            },
          ].map((item) => (
            <div
              key={item.step}
              className={`rounded-xl border p-4 transition-colors ${
                isLoading
                  ? "bg-white border-neutral-300"
                  : "bg-white/60 border-neutral-200/70"
              }`}
            >
              <span className="text-[11px] font-mono font-semibold text-neutral-400">
                STEP {item.step}
              </span>
              <p className="mt-1 text-xs font-bold text-neutral-800">
                {item.title}
              </p>
              <p className="mt-0.5 text-xs text-neutral-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <footer className="w-full bg-white border-t border-neutral-200 px-6 md:px-10 py-4 text-xs text-neutral-500 flex items-center justify-between">
        <span>Public videos only</span>
        <span className="inline-flex items-center gap-2 font-mono text-neutral-600">
          <span
            className={`h-2 w-2 rounded-full ${
              isLoading ? "bg-amber-500 animate-pulse" : "bg-emerald-500"
            }`}
          />
          {isLoading ? "PROCESSING" : "READY"}
        </span>
      </footer>
    </main>
  );
};

export default UploadPage;