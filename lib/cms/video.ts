export const VIDEO_PLACEMENTS = {
  "prof-1": "BAMS 1st Professional",
  "prof-2": "BAMS 2nd Professional",
  "prof-3": "BAMS 3rd / Final Professional",
  "ayurveda-history": "History of Ayurveda",
} as const;

export type VideoPlacement = keyof typeof VIDEO_PLACEMENTS;

export function isVideoPlacement(value: unknown): value is VideoPlacement {
  return typeof value === "string" && Object.hasOwn(VIDEO_PLACEMENTS, value);
}

export function parseCMSVideo(value: unknown) {
  if (typeof value !== "string" || value.length > 2048 || !value.startsWith("https://")
    || /[\s\\#]/.test(value)) return null;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  const { hostname, pathname, searchParams } = url;

  if (hostname === "www.instagram.com" || hostname === "instagram.com") {
    const id = pathname.match(/^\/reel\/([A-Za-z0-9_-]{1,32})\/?$/)?.[1];
    if (!id) return null;
    const watchUrl = `https://www.instagram.com/reel/${id}/`;
    return { platform: "Instagram", watchUrl, embedUrl: `${watchUrl}embed/`, portrait: true } as const;
  }

  if (!["youtu.be", "youtube.com", "www.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(hostname)) return null;

  const portrait = pathname.startsWith("/shorts/");
  let id: string | undefined;
  if (hostname === "youtu.be") {
    id = pathname.slice(1);
  } else if (pathname === "/watch") {
    const ids = searchParams.getAll("v");
    if (ids.length === 1) [id] = ids;
  } else {
    id = pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})\/?$/)?.[1];
  }

  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) return null;

  return {
    platform: "YouTube",
    watchUrl: portrait ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
    portrait,
  } as const;
}

export type PublishedVideo = NonNullable<ReturnType<typeof parseCMSVideo>> & { id: string; title: string };
