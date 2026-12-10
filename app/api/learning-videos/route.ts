import "server-only";

import { NextRequest, NextResponse } from "next/server";
import { CMS_COLLECTIONS } from "@/lib/cms/validation";
import { isVideoPlacement, parseCMSVideo, type PublishedVideo } from "@/lib/cms/video";
import { getAdminDb } from "@/lib/firebase-admin";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: NextRequest) {
  const placement = request.nextUrl.searchParams.get("placement");
  if (!isVideoPlacement(placement)) {
    return NextResponse.json({ error: "Unknown video destination." }, { status: 400, headers });
  }

  try {
    const records = await getAdminDb()
      .collection(CMS_COLLECTIONS.video)
      .where("publicVideoPlacement", "==", placement)
      .select("title", "url", "prof", "status", "updatedAt")
      .get();

    const videos = records.docs.flatMap((record) => {
      const { title, url, prof, status, updatedAt } = record.data();
      if (status !== "published" || prof !== placement || typeof title !== "string" || !title.trim()) return [];

      const video = parseCMSVideo(url);
      if (!video) return [];
      return [{
        video: { ...video, id: record.id, title } satisfies PublishedVideo,
        updated: typeof updatedAt?.toMillis === "function" ? updatedAt.toMillis() : 0,
      }];
    });

    videos.sort((first, second) => second.updated - first.updated);
    return NextResponse.json({ videos: videos.map(({ video }) => video) }, { headers });
  } catch (error) {
    console.error("Unable to load published learning videos", error);
    return NextResponse.json({ error: "Videos are temporarily unavailable." }, { status: 503, headers });
  }
}
