import assert from "node:assert/strict";
import test from "node:test";
import { createCalendarDays, filterPosts, statusGroup, statusText } from "../src/planner";
import type { Post } from "../src/types";

const posts: Post[] = [
  { id: "p1", title: "แผนโพสต์ IG", publishDate: "2026-12-03", publishTime: "09:00", platform: "Instagram", status: "🎬 Review", source: "fixture" },
  { id: "p2", title: "Draft ไม่มีวันที่", publishDate: null, platform: "Facebook", status: "Draft", source: "fixture" },
  { id: "p3", title: "January post", publishDate: "2027-01-02", platform: "Instagram", status: "✅ Done", source: "fixture" },
];

test("calendar grid has 42 cells and starts on Monday", () => {
  const days = createCalendarDays(new Date(2026, 11, 1));
  assert.equal(days.length, 42);
  assert.equal(days[0].getDay(), 1);
  assert.equal(days[0].toISOString().slice(0, 10), "2026-11-30");
});

test("calendar filters by month and excludes undated posts", () => {
  const visible = filterPosts(posts, new Date(2026, 11, 1), "calendar", "ทั้งหมด", "ทั้งหมด", "");
  assert.deepEqual(visible.map((post) => post.id), ["p1"]);
});

test("list view retains undated records for review but not other months", () => {
  const visible = filterPosts(posts, new Date(2026, 11, 1), "list", "ทั้งหมด", "ทั้งหมด", "");
  assert.deepEqual(visible.map((post) => post.id), ["p1", "p2"]);
});

test("filters combine platform, normalized status, and case-insensitive search", () => {
  const visible = filterPosts(posts, new Date(2026, 11, 1), "calendar", "Instagram", "รอตรวจ", "แผนโพสต์");
  assert.deepEqual(visible.map((post) => post.id), ["p1"]);
});

test("status labels normalize expected sheet values", () => {
  assert.equal(statusGroup("✅ Done"), "done");
  assert.equal(statusGroup("🎬 Review"), "review");
  assert.equal(statusGroup("📝 In Progress"), "progress");
  assert.equal(statusGroup("⚠️ Blocked"), "blocked");
  assert.equal(statusText("📌 To Do"), "รอเริ่ม");
});
