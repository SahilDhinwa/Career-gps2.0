"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Film, Play } from "lucide-react";
import type { PublishedVideo, VideoPlacement } from "@/lib/cms/video";

function VideoCard({ video }: { video: PublishedVideo }) {
  const [showPlayer, setShowPlayer] = useState(false);
  const playerId = `learning-player-${video.id}`;

  return (
    <li className="min-w-0 rounded-xl border border-current/20 bg-background/35 p-4 sm:p-5">
      <Film className="mb-3 h-5 w-5" aria-hidden="true" />
      <h3 className="font-heading text-xl font-semibold">{video.title}</h3>
      <p className="mt-1 text-sm">{video.platform}</p>
      <div className="mt-3 flex flex-wrap gap-x-4">
        <button
          type="button"
          aria-expanded={showPlayer}
          aria-controls={playerId}
          onClick={() => setShowPlayer(!showPlayer)}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          {showPlayer ? "Close player" : "Load player"}
          <span className="sr-only"> for {video.title}</span>
        </button>
        <a
          href={video.watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline underline-offset-4"
        >
          Open on {video.platform}<span className="sr-only"> (new tab)</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
      <div id={playerId} hidden={!showPlayer}>
        {showPlayer && (
          <iframe
            title={`${video.title} · ${video.platform}`}
            src={video.embedUrl}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className={`mx-auto mt-3 block w-full rounded-lg bg-black ${video.portrait ? "aspect-[9/16] max-w-[360px]" : "aspect-video"}`}
          />
        )}
      </div>
    </li>
  );
}

export default function LearningVideos({ placement, emptyMessage }: { placement: VideoPlacement; emptyMessage: string }) {
  const [videos, setVideos] = useState<PublishedVideo[] | "error" | null>(null);
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    const request = new AbortController();

    async function loadVideos() {
      try {
        const response = await fetch(`/api/learning-videos?placement=${placement}`, { signal: request.signal });
        if (!response.ok) throw new Error("Unable to load videos.");
        const result: { videos: PublishedVideo[] } = await response.json();
        setVideos(result.videos);
      } catch {
        if (!request.signal.aborted) setVideos("error");
      }
    }

    void loadVideos();
    return () => request.abort();
  }, [placement]);

  if (Array.isArray(videos) && videos.length > 0) {
    return (
      <>
        <p className="mb-3 text-sm">Loading a player connects to its video provider.</p>
        <ul className="grid gap-4 sm:grid-cols-2">
          {videos.slice(0, visibleCount).map((video) => <VideoCard key={video.id} video={video} />)}
        </ul>
        {visibleCount < videos.length && (
          <button type="button" onClick={() => setVisibleCount(visibleCount + 6)} className="mt-3 min-h-11 text-sm font-semibold underline underline-offset-4">
            Show more videos
          </button>
        )}
      </>
    );
  }

  return (
    <p role="status" className="text-sm">
      {videos === null ? "Loading videos…" : videos === "error" ? "Videos are temporarily unavailable." : emptyMessage}
    </p>
  );
}
