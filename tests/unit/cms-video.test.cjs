const test = require("node:test");
const assert = require("node:assert/strict");

test("CMS accepts public Instagram Reel links and removes sharing parameters", async () => {
  const { parseCMSVideo } = await import("../../lib/cms/video.ts");
  assert.deepEqual(parseCMSVideo("https://instagram.com/reel/Example_reel/?igsh=sharing"), {
    platform: "Instagram",
    watchUrl: "https://www.instagram.com/reel/Example_reel/",
    embedUrl: "https://www.instagram.com/reel/Example_reel/embed/",
    portrait: true,
  });
});

test("CMS supports the previous YouTube link formats and preserves the Shorts layout", async () => {
  const { parseCMSVideo } = await import("../../lib/cms/video.ts");
  for (const url of [
    "https://youtu.be/abcdefghijk?si=example",
    "https://www.youtube.com/watch?v=abcdefghijk",
    "https://youtube.com/live/abcdefghijk",
    "https://www.youtube-nocookie.com/embed/abcdefghijk",
  ]) {
    assert.equal(parseCMSVideo(url)?.embedUrl, "https://www.youtube-nocookie.com/embed/abcdefghijk");
  }
  assert.equal(parseCMSVideo("https://youtube.com/shorts/abcdefghijk/")?.portrait, true);
});

test("CMS rejects non-video links and only uses registered destinations", async () => {
  const { isVideoPlacement, parseCMSVideo } = await import("../../lib/cms/video.ts");
  for (const url of [
    "https://www.instagram.com/p/Example_reel/",
    "http://www.instagram.com/reel/Example_reel/",
    "https://www.instagram.com/reel/Example_reel/embed/",
    "https://www.instagram.com/reel/",
    "https://www.instagram.com:444/reel/Example_reel/",
    "https://www.instagram.com/reel/Example_reel/#section",
    "https://www.youtube.com/watch?v=abcdefghijk&v=12345678901",
  ]) {
    assert.equal(parseCMSVideo(url), null, url);
  }
  assert.equal(isVideoPlacement("ayurveda-history"), true);
  assert.equal(isVideoPlacement("prof-2"), true);
  assert.equal(isVideoPlacement("other"), false);
});
