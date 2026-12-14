// Tests for the generated searchGet call. They run against the built client
// (typescript/dist) with a fake fetch, so they never reach the real API.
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

const verse = {
  id: 5,
  user_id: "u1",
  bible_id: "esv",
  book: "Genesis",
  chapter: 8,
  start_chapter: 8,
  end_chapter: 9,
  start_verse: 20,
  end_verse: 17,
  content: "<sup>20</sup>Then Noah built an altar… <sup>9:1</sup>And God blessed Noah…",
  is_favorite: false,
  created_at: "2026-12-06T00:00:00Z",
  last_updated: "2026-12-06T00:00:00Z",
  fums_token: "token-ch8 token-ch9",
};

test("searchGet sends start_chapter and end_chapter for a cross-chapter passage", async () => {
  const { calls, fetchApi } = fakeFetch(200, { verse });

  const result = await apiWith(fetchApi).searchGet({
    book: "Genesis",
    startChapter: 8,
    endChapter: 9,
    startVerse: 20,
    endVerse: 17,
  });

  assert.equal(calls.length, 1);
  const { pathname, params } = query(calls[0].url);
  assert.equal(pathname, "/search");
  assert.deepEqual(params, {
    book: "Genesis",
    start_chapter: "8",
    end_chapter: "9",
    start_verse: "20",
    end_verse: "17",
  });
  assert.equal(calls[0].init.method, "GET");
  assert.equal(calls[0].init.headers["X-Hey-Bible-Api-Key"], "test-key");
  assert.equal(result.verse.book, "Genesis");
  assert.equal(result.verse.startVerse, 20);
});

test("searchGet returns where a cross-chapter passage starts and ends", async () => {
  const { fetchApi } = fakeFetch(200, { verse });
  const { verse: got } = await apiWith(fetchApi).searchGet({
    book: "Genesis",
    startChapter: 8,
    endChapter: 9,
    startVerse: 20,
    endVerse: 17,
  });
  // Genesis 8:20-9:17: without end_chapter this would read as an empty range in chapter 8.
  assert.equal(got.startChapter, 8);
  assert.equal(got.startVerse, 20);
  assert.equal(got.endChapter, 9);
  assert.equal(got.endVerse, 17);
  assert.equal(got.fumsToken, "token-ch8 token-ch9");
});

test("searchGet still sends the deprecated chapter parameter", async () => {
  const { calls, fetchApi } = fakeFetch(200, { verse: { ...verse, chapter: 3 } });
  await apiWith(fetchApi).searchGet({ book: "John", chapter: 3, startVerse: 16, endVerse: 16 });
  assert.deepEqual(query(calls[0].url).params, {
    book: "John",
    chapter: "3",
    start_verse: "16",
    end_verse: "16",
  });
});

test("searchGet no longer requires chapter on the client side", async () => {
  const { calls, fetchApi } = fakeFetch(200, { verse });
  await apiWith(fetchApi).searchGet({ book: "Ruth", startChapter: 1, endChapter: 3 });
  assert.deepEqual(query(calls[0].url).params, {
    book: "Ruth",
    start_chapter: "1",
    end_chapter: "3",
  });
});

test("searchGet still requires book", async () => {
  const { calls, fetchApi } = fakeFetch(200, { verse });
  const error = await apiWith(fetchApi)
    .searchGet({ startChapter: 1 })
    .then(() => assert.fail("expected searchGet to throw"), (e) => e);
  assert.equal(error.name, "RequiredError");
  assert.equal(calls.length, 0);
});

test("searchGet throws a ResponseError carrying the 400 body", async () => {
  const message = "Parameter end_chapter must be >= start_chapter and <= 999";
  const { fetchApi } = fakeFetch(400, { error: message });
  const error = await apiWith(fetchApi)
    .searchGet({ book: "Genesis", startChapter: 9, endChapter: 8 })
    .then(() => assert.fail("expected searchGet to throw"), (e) => e);
  assert.equal(error.name, "ResponseError");
  assert.equal(error.response.status, 400);
  assert.deepEqual(await error.response.json(), { error: message });
});
