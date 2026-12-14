// Tests for the generated creditsGet and versesGet calls. They run against the
// built client (typescript/dist) with a fake fetch, so they never reach the real API.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { Configuration, HeyBibleApi } = require("../typescript/dist/index.js");

function fakeFetch(status, body) {
  const calls = [];
  const fetchApi = async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  };
  return { calls, fetchApi };
}

function apiWith(fetchApi) {
  return new HeyBibleApi(
    new Configuration({ apiKey: "test-key", basePath: "http://api.test", fetchApi }),
  );
}

function query(url) {
  const { pathname, searchParams } = new URL(url);
  return { pathname, params: Object.fromEntries(searchParams) };
}

// What the API's GET /credits handler returns: the balance, and image models cheapest first.
const credits = {
  balance: 42,
  image_models: [
    { id: "flux-2-pro", name: "Flux 2 Pro", cost_credits: 3 },
    { id: "gpt-image-2", name: "GPT Image 2", cost_credits: 12 },
  ],
};

test("creditsGet sends GET /credits with the API key", async () => {
  const { calls, fetchApi } = fakeFetch(200, credits);
  await apiWith(fetchApi).creditsGet();
  assert.equal(calls.length, 1);
  const { pathname, params } = query(calls[0].url);
  assert.equal(pathname, "/credits");
  assert.deepEqual(params, {});
  assert.equal(calls[0].init.method, "GET");
  assert.equal(calls[0].init.headers["X-Hey-Bible-Api-Key"], "test-key");
});

test("creditsGet returns the balance and each image model's cost", async () => {
  const { fetchApi } = fakeFetch(200, credits);
  const result = await apiWith(fetchApi).creditsGet();
  assert.equal(result.balance, 42);
  assert.deepEqual(result.imageModels, [
    { id: "flux-2-pro", name: "Flux 2 Pro", costCredits: 3 },
    { id: "gpt-image-2", name: "GPT Image 2", costCredits: 12 },
  ]);
});

const savedVerse = {
  id: 7,
  user_id: "u1",
  bible_id: "9879dbb7cfe39e4d-04",
  book: "Genesis",
  chapter: 8,
  start_chapter: 8,
  end_chapter: 9,
  start_verse: 20,
  end_verse: 17,
  content: "<sup>20</sup>Then Noah built an altar…",
  is_favorite: true,
  created_at: "2026-12-06T00:00:00Z",
  last_updated: "2026-12-07T00:00:00Z",
  content_refreshed_at: "2026-12-07T00:00:00Z",
  fums_token: null,
};

test("versesGet sends limit and offset and returns the page", async () => {
  const { calls, fetchApi } = fakeFetch(200, {
    verses: [savedVerse],
    count: 1,
    offset: 20,
    limit: 10,
  });
  const result = await apiWith(fetchApi).versesGet({ limit: 10, offset: 20 });
  const { pathname, params } = query(calls[0].url);
  assert.equal(pathname, "/verses");
  assert.deepEqual(params, { limit: "10", offset: "20" });
  assert.equal(calls[0].init.headers["X-Hey-Bible-Api-Key"], "test-key");
  assert.equal(result.count, 1);
  assert.equal(result.offset, 20);
  assert.equal(result.limit, 10);
  const [verse] = result.verses;
  assert.equal(verse.book, "Genesis");
  assert.equal(verse.startChapter, 8);
  assert.equal(verse.endChapter, 9);
  assert.equal(verse.endVerse, 17);
  assert.equal(verse.isFavorite, true);
  assert.ok(verse.lastUpdated instanceof Date);
  assert.equal(verse.notes, undefined);
});

test("versesGet works with no arguments", async () => {
  const { calls, fetchApi } = fakeFetch(200, { verses: [], count: 0, offset: 0, limit: 10 });
  const result = await apiWith(fetchApi).versesGet();
  assert.deepEqual(query(calls[0].url).params, {});
  assert.deepEqual(result.verses, []);
});

test("versesGet by id returns the verse with its notes and images", async () => {
  const { calls, fetchApi } = fakeFetch(200, {
    verses: [
      {
        ...savedVerse,
        notes: [
          {
            id: 3,
            verse_id: 7,
            user_id: "u1",
            content: "God keeps his promises",
            created_at: "2026-12-07T00:00:00Z",
            last_modified: null,
          },
        ],
        images: [
          {
            id: 9,
            verse_id: 7,
            user_id: "u1",
            storage_path: "u1/9.png",
            thumbnail_path: "u1/9-thumb.png",
            background_path: null,
            prompt: "a rainbow over the ark",
            size: "square",
            model: "flux-2-pro",
            overlay: { align: "center" },
            created_at: "2026-12-07T00:00:00Z",
          },
        ],
      },
    ],
  });
  const result = await apiWith(fetchApi).versesGet({ id: 7 });
  assert.deepEqual(query(calls[0].url).params, { id: "7" });
  assert.equal(result.count, undefined);
  const [verse] = result.verses;
  assert.equal(verse.notes.length, 1);
  assert.equal(verse.notes[0].verseId, 7);
  assert.equal(verse.notes[0].content, "God keeps his promises");
  assert.equal(verse.images.length, 1);
  assert.equal(verse.images[0].storagePath, "u1/9.png");
  assert.equal(verse.images[0].thumbnailPath, "u1/9-thumb.png");
  assert.deepEqual(verse.images[0].overlay, { align: "center" });
});

test("versesGet throws a ResponseError carrying the 404 body", async () => {
  const { fetchApi } = fakeFetch(404, { error: "Verse not found" });
  const error = await apiWith(fetchApi)
    .versesGet({ id: 999 })
    .then(() => assert.fail("expected versesGet to throw"), (e) => e);
  // The client compiles to ES5, so instanceof ResponseError is false; check the name.
  assert.equal(error.name, "ResponseError");
  assert.equal(error.response.status, 404);
  assert.deepEqual(await error.response.json(), { error: "Verse not found" });
});
