'use client'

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
    <main className="min-h-screen w-full bg-white text-black flex flex-col justify-between selection:bg-black selection:text-white">
      
      <header className="w-full border-b border-neutral-200 px-6 py-4 flex items-center justify-between">
        <Link href={"/"} className="text-sm font-semibold tracking-tight uppercase">Song Finder</Link>
      </header>

      <div className="w-full max-w-xl mx-auto px-6 py-16">
        <div className="mb-8">
          <div className="inline-block border border-black px-2 py-0.5 text-[11px] font-mono uppercase tracking-wider mb-4">
            Source: YouTube
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-black">
            Upload Section
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-neutral-600 leading-relaxed">
            Paste a link from YouTube and we will handle the fetching, processing, and uploading automatically.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label
            htmlFor="url"
            className="block text-xs font-mono uppercase tracking-wider text-neutral-700 mb-2"
          >
            Video URL
          </label>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="url"
              name="url"
              id="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="flex-1 px-3.5 py-2.5 text-sm bg-white text-black placeholder:text-neutral-400 border border-neutral-300 rounded-md focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors"
            />
            <button
              type="submit"
              disabled={!url.trim() || isLoading}
              className="px-6 py-2.5 text-sm font-medium bg-black text-white rounded-md hover:bg-neutral-800 active:bg-neutral-950 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              {isLoading ? "Processing..." : "Upload"}
            </button>
          </div>

          <div className="mt-4 pt-4 border-t border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-neutral-500">
            <span>Supports standard watch, Shorts, and youtu.be links</span>
            <span className="font-mono text-neutral-400">MP4 / WEBM</span>
          </div>
        </form>
      </div>

      <footer className="w-full border-t border-neutral-200 px-6 py-4 text-xs text-neutral-500 flex items-center justify-between">
        <span>Public videos only</span>
        <span className="font-mono">READY</span>
      </footer>
    </main>
  );
};

export default UploadPage;